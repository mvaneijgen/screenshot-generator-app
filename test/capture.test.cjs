const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readdirSync } = require('node:fs');
const fs = require('node:fs/promises');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { generateScreenshots } = require('../src/plugins/puppeteer.cjs');

const chromePath = process.env.SCREENSHOT_TEST_CHROME;

test('JPEG keeps the device viewport, one header, one sticky bar and a bottom footer', {
  skip: chromePath ? false : 'Set SCREENSHOT_TEST_CHROME to a Chrome executable for the browser regression',
}, async t => {
  const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'screenshot-test-'));
  t.after(() => fs.rm(temp, { recursive: true, force: true }));
  const output = path.join(temp, 'new-output');
  const server = http.createServer((request, response) => {
    if (request.url === '/lazy.svg') {
      response.setHeader('Content-Type', 'image/svg+xml');
      setTimeout(() => response.end('<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><rect width="1" height="1" fill="cyan"/></svg>'), 180);
      return;
    }
    const meta = request.url.includes('legacy') ? '' : '<meta name="viewport" content="width=device-width, initial-scale=1">';
    response.setHeader('Content-Type', 'text/html');
    response.end(`<!doctype html>${meta}<style>
      * { margin: 0 }
      html { scroll-behavior: smooth }
      header, footer { position: fixed; left: 0; right: 0; height: 12px }
      header { top: 0; background: red }
      article { height: 100vh; background: yellow }
      aside { position: sticky; top: 0; height: 16px; background: lime }
      section { height: 360px; background: white; position: relative }
      img { position: absolute; bottom: 20px; width: 100%; height: 20px }
      footer { bottom: 0; background: blue }
    </style><header></header><article></article><aside></aside><section><img></section><footer></footer>
    <script>
      const image = document.querySelector('img');
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) {
          image.src = '/lazy.svg';
          observer.disconnect();
        }
      });
      observer.observe(image);
    </script>`);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port + '/page';
  const devices = [
    { deviceName: 'Desktop', width: 360, height: 220, deviceScaleFactor: 1 },
    { deviceName: '../Phone', width: 320, height: 200, deviceScaleFactor: 2, mobile: true, touch: true },
  ];
  const progress = [];
  const count = await generateScreenshots({
    urls: [base + '?responsive', base + '?legacy'], devices, directory: output, chromePath,
    customCSS: 'article { background: #ff00ff }', quality: 96,
  }, () => progress.push(readdirSync(output, { recursive: true }).filter(file => file.endsWith('.jpg')).length));
  assert.equal(count, 4);
  assert.deepEqual(progress, [1, 2, 3, 4]);
  const { launch } = await import('puppeteer-core');
  const browser = await launch({ executablePath: chromePath });
  t.after(() => browser.close());
  const page = await browser.newPage();
  for (const directory of await fs.readdir(output)) {
    const device = devices[directory === 'Desktop' ? 0 : 1];
    const folder = path.join(output, directory);
    const names = await fs.readdir(folder);
    assert.equal(names.length, 2, 'query variants produce distinct output files');
    let checkedResponsive = false;
    for (const name of names) {
      assert.ok(name.endsWith('.jpg'));
      const jpeg = await fs.readFile(path.join(folder, name));
      const { width, height, runs } = await page.evaluate(async base64 => {
        const image = new Image();
        image.src = 'data:image/jpeg;base64,' + base64;
        await image.decode();
        const canvas = new OffscreenCanvas(1, image.height);
        const context = canvas.getContext('2d');
        context.drawImage(image, image.width / 2, 0, 1, image.height, 0, 0, 1, image.height);
        const { data } = context.getImageData(0, 0, 1, image.height);
        const runs = [];
        for (let y = 0; y < image.height; y++) {
          const rgb = Array.from(data.subarray(y * 4, y * 4 + 3), value => Number(value > 128)).join('');
          if (runs.at(-1)?.[0] !== rgb) runs.push([rgb, y]);
        }
        return { width: image.width, height: image.height, runs };
      }, jpeg.toString('base64'));
      const dpr = device.deviceScaleFactor;
      assert.equal(width, device.width * dpr);
      if (height === (device.height + 376) * dpr) {
        assert.deepEqual(runs, [
          ['100', 0], ['101', 12 * dpr], ['010', device.height * dpr],
          ['111', (device.height + 16) * dpr], ['011', height - 40 * dpr],
          ['111', height - 20 * dpr], ['001', height - 12 * dpr],
        ]);
        checkedResponsive = true;
      }
    }
    assert.ok(checkedResponsive, 'responsive page matches the requested CSS viewport height');
  }
});
