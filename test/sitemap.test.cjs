const assert = require('node:assert/strict');
const http = require('node:http');
const { test } = require('node:test');
const { gzipSync } = require('node:zlib');
const { loadSitemap, loadSitemapWithTypes } = require('../src/plugins/sitemap.cjs');

test('loads URL sets, nested indexes and text sitemaps independent of CMS', async t => {
  const requests = [];
  const server = http.createServer((request, response) => {
    requests.push(request.url);
    switch (request.url) {
      case '/sitemap_index.xml':
        response.writeHead(302, { Location: '/maps/index.xml' }).end();
        break;
      case '/maps/index.xml':
        response.end(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
          <sitemap><loc>nested.xml</loc></sitemap>
          <sitemap><loc>extra.txt</loc></sitemap></sitemapindex>`);
        break;
      case '/maps/nested.xml':
        response.end(`<sitemapindex><sitemap><loc>index.xml</loc></sitemap>
          <sitemap><loc>pages.xml.gz</loc></sitemap></sitemapindex>`);
        break;
      case '/maps/pages.xml.gz':
      case '/compressed-over-http':
        if (request.url === '/compressed-over-http') response.setHeader('Content-Encoding', 'gzip');
        response.end(gzipSync(`<?xml version="1.0"?>
          <s:urlset xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
            <s:url><image:image><image:loc>https://example.com/image.jpg</image:loc></image:image>
              <s:loc>https://example.com/?a=1&amp;b=2</s:loc></s:url>
            <s:url><s:loc><![CDATA[https://example.com/contact]]></s:loc></s:url>
          </s:urlset>`));
        break;
      case '/maps/extra.txt':
        response.end('https://example.com/contact\r\nhttps://example.com/about\n');
        break;
      case '/bad.xml':
        response.end('<urlset><url></urlset>');
        break;
      case '/empty.xml':
        response.end('<urlset/>');
        break;
      case '/html':
        response.end('<html><body>Not a sitemap</body></html>');
        break;
      case '/invalid-protocol.xml':
        response.end('<urlset><url><loc>file:///tmp/example.html</loc></url></urlset>');
        break;
      default:
        response.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const pages = ['https://example.com/?a=1&b=2', 'https://example.com/contact'];
  assert.deepEqual(await loadSitemap(base + '/sitemap_index.xml'), [...pages, 'https://example.com/about']);
  assert.deepEqual(requests, [
    '/sitemap_index.xml', '/maps/index.xml', '/maps/nested.xml', '/maps/pages.xml.gz', '/maps/extra.txt',
  ]);
  assert.deepEqual(await loadSitemap(base + '/compressed-over-http'), pages);
  await assert.rejects(loadSitemap(base + '/bad.xml'), /bad\.xml.*close tag/i);
  await assert.rejects(loadSitemap(base + '/missing.xml'), /HTTP 404/);
  await assert.rejects(loadSitemap(base + '/html'), /Expected a sitemap/);
  await assert.rejects(loadSitemap(base + '/empty.xml'), /no page URLs/);
  await assert.rejects(loadSitemap(base + '/invalid-protocol.xml'), /HTTP or HTTPS/);
});

test('keeps post types across paginated sitemaps and prefers ordinary pages on overlap', async t => {
  const maps = {
    'member-sitemap2.xml': ['members/two', 'about'],
    'page-sitemap.xml': ['about', 'home'],
    'wp-sitemap-posts-post-2.xml': ['news/hello', 'home'],
    'wp-sitemap-posts-job-listing-1.xml': ['jobs/designer'],
    'sitemap-1.xml': ['help', 'members/two'],
    'wp-sitemap-taxonomies-category-1.xml': ['topics/design'],
    'index-sitemap.xml': ['contact'],
  };
  const server = http.createServer((request, response) => {
    const filename = new URL(request.url, 'http://localhost').pathname.slice(1);
    if (filename === 'sitemap.xml') {
      response.end('<sitemapindex>' + Object.keys(maps).map(name =>
        `<sitemap><loc>${name}</loc></sitemap>`).join('') + '</sitemapindex>');
    } else if (Object.hasOwn(maps, filename)) {
      response.end('<urlset>' + maps[filename].map(slug =>
        `<url><loc>https://example.com/${slug}</loc></url>`).join('') + '</urlset>');
    } else {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const result = await loadSitemapWithTypes(base + '/sitemap.xml');
  assert.deepEqual(result.urls, [
    'members/two', 'about', 'home', 'news/hello', 'jobs/designer', 'help', 'topics/design', 'contact',
  ].map(slug => 'https://example.com/' + slug));
  assert.deepEqual(result.typesByUrl, {
    'https://example.com/members/two': 'member',
    'https://example.com/about': 'page',
    'https://example.com/home': 'page',
    'https://example.com/news/hello': 'post',
    'https://example.com/jobs/designer': 'job-listing',
  });
  assert.deepEqual((await loadSitemapWithTypes(base + '/member-sitemap2.xml?view=xml')).typesByUrl, {
    'https://example.com/members/two': 'member',
    'https://example.com/about': 'member',
  });
});
