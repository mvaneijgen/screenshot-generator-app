const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('screenshotApp', {
  defaults: () => ipcRenderer.invoke('defaults'),
  chooseDirectory: () => ipcRenderer.invoke('choose-directory'),
  loadSitemap: url => ipcRenderer.invoke('load-sitemap', url),
  generate: options => ipcRenderer.invoke('generate', options),
  onProgress(callback) {
    const listener = (_event, progress) => callback(progress)
    ipcRenderer.on('capture-progress', listener)
    return () => ipcRenderer.removeListener('capture-progress', listener)
  }
})
