const { gunzip } = require('node:zlib');
const { promisify } = require('node:util');
const { SaxesParser } = require('saxes');

const decompress = promisify(gunzip);
const maxBytes = 50 * 1024 * 1024; // Sitemap protocol limit, uncompressed.

function httpURL(value, base) {
  const url = new URL(value, base);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Sitemap locations must use HTTP or HTTPS.');
  }
  return url.href;
}

async function readSitemap(response) {
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const chunks = [];
  let bytes = 0;
  for await (const chunk of response.body) {
    bytes += chunk.length;
    if (bytes > maxBytes) throw new Error('Sitemap exceeds 50 MB.');
    chunks.push(chunk);
  }
  let buffer = Buffer.concat(chunks);
  // fetch already decompresses HTTP Content-Encoding. Some servers serve raw .gz files.
  if (buffer[0] === 0x1f && buffer[1] === 0x8b) {
    buffer = await decompress(buffer, { maxOutputLength: maxBytes });
  }
  return buffer.toString('utf8').trim();
}

function parseSitemap(source, base) {
  if (!source.startsWith('<')) {
    const lines = source.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    if (!lines.length || lines.some(line => !/^https?:\/\//i.test(line))) {
      throw new Error('Expected an XML sitemap or a text list of HTTP URLs.');
    }
    return { index: false, locations: lines.map(line => httpURL(line)) };
  }

  const parser = new SaxesParser({ xmlns: true });
  const stack = [];
  const locations = [];
  let index = false;
  let location = null;
  parser.on('opentag', tag => {
    stack.push(tag);
    if (stack.length === 1) {
      index = tag.local === 'sitemapindex';
      if (!index && tag.local !== 'urlset') {
        throw new Error('Expected a sitemap index or URL set.');
      }
    }
    // Only read direct sitemap loc elements. Image/video extensions have their own loc.
    if (stack.length === 3 && stack[1].local === (index ? 'sitemap' : 'url') &&
        tag.local === 'loc' && stack[1].uri === stack[0].uri && tag.uri === stack[0].uri) {
      location = '';
    }
  });
  const addText = text => {
    if (location !== null && stack.length === 3) location += text;
  };
  parser.on('text', addText);
  parser.on('cdata', addText);
  parser.on('closetag', () => {
    if (location !== null && stack.length === 3) {
      if (location.trim()) locations.push(httpURL(location.trim(), base));
      location = null;
    }
    stack.pop();
  });
  parser.write(source).close();
  return { index, locations };
}

function sitemapPostType(url) {
  const filename = new URL(url).pathname.split('/').pop().toLowerCase();
  const core = /^wp-sitemap-posts-([a-z0-9_-]+)-\d+\.xml(?:\.gz)?$/.exec(filename);
  if (core) return core[1];
  const yoast = /^([a-z][a-z0-9_-]*)-sitemap\d*\.xml(?:\.gz)?$/.exec(filename);
  // Yoast names author and taxonomy maps the same way as custom post types.
  if (!yoast || /^(?:wp|sitemaps?(?:[-_]?(?:index|\d+))?|index|author|category|post_tag)$/.test(yoast[1])) return null;
  return yoast[1];
}

async function loadSitemapWithTypes(input) {
  const pending = [httpURL(input)];
  const visited = new Set();
  const pages = new Set();
  const typesByUrl = {};
  while (pending.length) {
    const url = pending.pop();
    if (visited.has(url)) continue;
    visited.add(url);
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
      visited.add(response.url);
      const { index, locations } = parseSitemap(await readSitemap(response), response.url);
      if (index) {
        for (let i = locations.length - 1; i >= 0; i--) pending.push(locations[i]);
      } else {
        const type = sitemapPostType(response.url) || sitemapPostType(url);
        for (const page of locations) {
          pages.add(page);
          if (type && (type === 'page' || !typesByUrl[page])) typesByUrl[page] = type;
        }
      }
    } catch (error) {
      throw new Error(`Could not read ${url}. ${error.message}`, { cause: error });
    }
  }
  if (!pages.size) throw new Error('This sitemap contains no page URLs.');
  return { urls: [...pages], typesByUrl };
}

async function loadSitemap(input) {
  return (await loadSitemapWithTypes(input)).urls;
}

module.exports = { loadSitemap, loadSitemapWithTypes };
