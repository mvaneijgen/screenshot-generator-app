const { createHash, randomUUID } = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');

function safeName(value, fallback) {
  const name = Array.from(value.normalize('NFC')
    .replace(/[<>:"/\\|?*\u0000-\u001f\u007f]/g, '-')
    .replace(/^[. ]+|[. ]+$/g, '')).slice(0, 42).join('').trimEnd();
  if (!name) return fallback;
  return /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(name) ? '_' + name : name;
}

function identifier(value) {
  return createHash('sha256').update(value).digest('hex').slice(0, 12);
}

// Executed inside the page, after navigation and custom CSS.
async function prepareCapture() {
  const scroll = top => window.scrollTo({ top, left: 0, behavior: 'instant' });
  const afterPaint = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const viewport = window.visualViewport;
  scroll(0);
  await afterPaint();
  // Give intersection observers and native lazy images a real viewport pass.
  // Snapshot the original end so infinite feeds cannot keep extending the run.
  const step = Math.max(1, Math.floor(viewport.height));
  const end = Math.min(document.scrollingElement.scrollHeight - step, 40 * step);
  const deadline = performance.now() + 1600;
  let top = 0;
  try {
    while (top < end && performance.now() < deadline) {
      top = Math.min(top + step, end);
      scroll(top);
      await afterPaint();
    }
  } finally {
    scroll(0);
    await afterPaint();
  }
  const pendingImages = Array.from(document.images).filter(image =>
    !image.complete && (image.currentSrc || image.src || image.srcset) &&
    image.getBoundingClientRect().top < top + step);
  let timer;
  try {
    await Promise.race([
      Promise.all([document.fonts.ready, ...pendingImages.map(image => image.decode().catch(() => {}))]),
      new Promise(resolve => { timer = setTimeout(resolve, 2000); }),
    ]);
  } finally {
    clearTimeout(timer);
  }
  const width = viewport.width;
  const height = Math.max(viewport.height, document.scrollingElement.scrollHeight);
  const extraHeight = height - viewport.height;

  // Chrome paints fixed elements at their viewport coordinates in a full-page clip.
  // Keep bottom-anchored bars at the bottom of the exported page. A transformed
  // ancestor (offsetParent) already gives a fixed child its own containing block.
  if (extraHeight > 0) {
    const bottomAnchors = [];
    const roots = [document];
    for (const root of roots) {
      for (const element of root.querySelectorAll('*')) {
        if (element.shadowRoot) roots.push(element.shadowRoot);
        const style = getComputedStyle(element);
        if (style.position !== 'fixed' || element.offsetParent != null || !element.computedStyleMap) continue;
        const computed = element.computedStyleMap();
        if (String(computed.get('top')) === 'auto' && String(computed.get('bottom')) !== 'auto') {
          bottomAnchors.push([element, parseFloat(style.bottom) - extraHeight]);
        }
      }
    }
    for (const [element, bottom] of bottomAnchors) {
      element.style.setProperty('transition', 'none', 'important');
      element.style.setProperty('bottom', bottom + 'px', 'important');
    }
  }
  // Mobile pages without a viewport meta tag can have a wider CSS layout and
  // an initial scale below 1. Their JPEG should still match the selected device.
  return { x: 0, y: 0, width, height, scale: viewport.scale };
}

async function capturePage(page, customCSS, quality) {
  if (customCSS) await page.addStyleTag({ content: customCSS });
  const clip = await page.evaluate(prepareCapture);
  return page.screenshot({
    type: 'jpeg',
    quality: Number(quality),
    clip,
    captureBeyondViewport: true,
  });
}

async function generateScreenshots({ urls, devices, directory, chromePath, customCSS, quality }, onProgress = () => {}) {
  const { launch } = await import('puppeteer-core');
  const browser = await launch({ executablePath: chromePath, headless: true });
  let count = 0;
  try {
    await fs.mkdir(directory, { recursive: true });
    const outputRoot = await fs.realpath(directory);
    for (const device of devices) {
      const clean = safeName(device.deviceName, 'Device');
      const folder = clean === device.deviceName ? clean : clean + '-' + identifier(device.deviceName);
      const deviceDirectory = path.join(outputRoot, folder);
      await fs.mkdir(deviceDirectory, { recursive: true });
      if (!(await fs.lstat(deviceDirectory)).isDirectory()) throw new Error('Invalid device folder: ' + folder);

      for (const url of urls) {
        const slug = safeName(new URL(url).pathname.split('/').filter(Boolean).join('_'), 'index');
        const imageName = device.width + 'x' + device.height + '-' + slug + '-' + identifier(url) + '.jpg';
        const temporary = path.join(deviceDirectory, '.' + randomUUID() + '.tmp');
        // A fresh page also isolates hash-only URLs, which otherwise keep the
        // previous capture's injected CSS and repositioned footer.
        const page = await browser.newPage();
        try {
          await page.setViewport({
            width: device.width,
            height: device.height,
            deviceScaleFactor: device.deviceScaleFactor,
            isMobile: device.mobile,
            hasTouch: device.touch,
          });
          if (device.userAgent) await page.setUserAgent(device.userAgent);
          if (customCSS) await page.setBypassCSP(true);
          await page.goto(url, { waitUntil: 'networkidle2' });
          const image = await capturePage(page, customCSS, quality);
          await fs.writeFile(temporary, image, { flag: 'wx' });
          await fs.rename(temporary, path.join(deviceDirectory, imageName));
          count++;
          onProgress(device.deviceName, url);
        } catch (cause) {
          throw new Error('Could not capture ' + url + ' at ' + device.width + '×' + device.height + ': ' + cause.message, { cause });
        } finally {
          await page.close();
          await fs.rm(temporary, { force: true });
        }
      }
    }
    return count;
  } finally {
    await browser.close();
  }
}

module.exports = { generateScreenshots };
