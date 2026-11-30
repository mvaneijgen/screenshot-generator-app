const { app, BrowserWindow, dialog, ipcMain, net, protocol } = require('electron')
const { existsSync } = require('node:fs')
const path = require('node:path')
const { pathToFileURL } = require('node:url')
const { loadSitemapWithTypes } = require('./plugins/sitemap.cjs')
const { generateScreenshots } = require('./plugins/puppeteer.cjs')

const developmentURL = !app.isPackaged && process.env.NUXT_DESKTOP_URL
const rendererURL = developmentURL || 'app://screenshot/'
protocol.registerSchemesAsPrivileged([{
  scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true }
}])

function defaultChrome() {
  const candidates = {
    darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      path.join(app.getPath('home'), 'Applications/Google Chrome.app/Contents/MacOS/Google Chrome')],
    win32: [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA]
      .filter(Boolean).map(dir => path.join(dir, 'Google', 'Chrome', 'Application', 'chrome.exe')),
    linux: ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser']
  }[process.platform] || []
  return candidates.find(file => existsSync(file)) || ''
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 900, useContentSize: true, titleBarStyle: 'hiddenInset',
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), sandbox: true, contextIsolation: true, nodeIntegration: false }
  })
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  win.webContents.on('will-navigate', event => event.preventDefault())
  win.loadURL(rendererURL)
}

function handle(channel, callback) {
  ipcMain.handle(channel, (event, ...args) => {
    const frame = event.senderFrame
    const expected = new URL(rendererURL)
    if (!frame || frame !== event.sender.mainFrame) throw new Error('Unknown application window.')
    const url = new URL(frame.url)
    if (url.protocol !== expected.protocol || url.host !== expected.host) throw new Error('Unknown application origin.')
    return callback(event, ...args)
  })
}

let running = false
app.whenReady().then(() => {
  const root = path.join(app.getAppPath(), '.output', 'public')
  protocol.handle('app', request => {
    const url = new URL(request.url)
    const relative = decodeURIComponent(url.pathname).slice(1) || 'index.html'
    const target = path.resolve(root, relative)
    if (url.host !== 'screenshot' || !target.startsWith(root + path.sep)) return new Response(null, { status: 404 })
    return net.fetch(pathToFileURL(target).href)
  })
  handle('defaults', () => ({ directory: app.getPath('downloads'), chromePath: defaultChrome() }))
  handle('choose-directory', async event => {
    const result = await dialog.showOpenDialog(BrowserWindow.fromWebContents(event.sender), {
      properties: ['openDirectory', 'createDirectory']
    })
    return result.canceled ? null : result.filePaths[0]
  })
  handle('load-sitemap', (_event, url) => loadSitemapWithTypes(url))
  handle('generate', async ({ sender }, options) => {
    if (running) throw new Error('A capture is already running.')
    if (!options || !path.isAbsolute(options.directory || '') || !path.isAbsolute(options.chromePath || '')) {
      throw new Error('Enter an absolute output folder and Chrome executable path.')
    }
    if (!Array.isArray(options.urls) || !options.urls.length || options.urls.some(url => !['http:', 'https:'].includes(new URL(url).protocol))) {
      throw new Error('Load a sitemap with HTTP or HTTPS pages.')
    }
    if (!Array.isArray(options.devices) || !options.devices.length || options.devices.some(device =>
      !device.deviceName || ![device.width, device.height].every(value => Number.isInteger(value) && value > 0 && value <= 8192) ||
      !Number.isFinite(device.deviceScaleFactor) || device.deviceScaleFactor <= 0)) {
      throw new Error('Select a valid screen size.')
    }
    if (!Number.isInteger(options.quality) || options.quality < 0 || options.quality > 100 || typeof options.customCSS !== 'string') {
      throw new Error('Check the capture quality and custom CSS.')
    }
    running = true
    try {
      return await generateScreenshots(options, (device, url) => {
        if (!sender.isDestroyed()) sender.send('capture-progress', { device, url })
      })
    } finally {
      running = false
    }
  })
  createWindow()
  if (app.isPackaged && existsSync(path.join(process.resourcesPath, 'app-update.yml'))) {
    const { autoUpdater } = require('electron-updater')
    autoUpdater.checkForUpdatesAndNotify().catch(error => console.warn('Update check:', error.message))
  }
  app.on('activate', () => {
    if (!BrowserWindow.getAllWindows().length) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
