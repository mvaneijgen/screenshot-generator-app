import assert from 'node:assert/strict';
import test from 'node:test';
import store from '../src/store/index.js';

const base = 'https://vaco.nl';
function load(paths, types = {}) {
  store.commit('SET_SITEMAP', {
    urls: paths.map(path => base + path),
    typesByUrl: Object.fromEntries(Object.entries(types).map(([path, type]) => [base + path, type])),
  });
  store.commit('SET_STATE', { key: 'pagesPerType', value: 1 });
  store.commit('SET_STATE', { key: 'amount', value: 100 });
}
function selection() {
  const selected = store.getters.getLimitSitemap;
  assert.equal(store.getters.getSitemapLength, selected.length);
  return selected.map(url => url.slice(base.length));
}

test('keeps listing and ordinary pages, and caps a known type across unrelated paths', () => {
  const paths = ['/members/21823/', '/', '/members/', '/members/12193/', '/profile/jo/', '/about/team/', '/about/contact/'];
  load(paths, Object.fromEntries(paths.map(path => [path, path.startsWith('/about') ? 'page' : 'member'])));
  assert.deepEqual(selection(), [paths[0], '/', '/members/', '/about/team/', '/about/contact/']);
  store.commit('SET_STATE', { key: 'pagesPerType', value: 2 });
  assert.deepEqual(selection(), paths.filter(path => path !== '/profile/jo/'));
  store.commit('SET_STATE', { key: 'pagesPerType', value: 0 });
  assert.deepEqual(selection(), paths);
});

test('generic sitemaps retain standalone pages and infer repeated paths and query records', () => {
  load(['/about', '/contact', '/members', '/members/21823/?lang=nl', '/members/12193/', '/news/story',
    '/news/other', '/?p=22', '/?p=23']);
  assert.deepEqual(selection(), ['/about', '/contact', '/members', '/members/21823/?lang=nl', '/news/story', '/?p=22']);
  store.commit('SET_SITEMAP', []);
  assert.deepEqual(selection(), []);
});

test('percentage samples different groups before repeats and capture order stays deterministic', () => {
  load(['/members/1', '/members/2', '/members/3', '/news/a', '/news/b', '/contact']);
  store.commit('SET_STATE', { key: 'pagesPerType', value: 0 });
  store.commit('SET_STATE', { key: 'amount', value: 50 });
  assert.deepEqual(selection(), ['/members/1', '/news/a', '/contact']);
  assert.deepEqual(selection(), ['/members/1', '/news/a', '/contact']);
});

test('identical type names from different hosts keep independent representatives', () => {
  const urls = [base + '/item', 'https://example.org/item'];
  store.commit('SET_SITEMAP', { urls, typesByUrl: Object.fromEntries(urls.map(url => [url, 'product'])) });
  store.commit('SET_STATE', { key: 'pagesPerType', value: 1 });
  store.commit('SET_STATE', { key: 'amount', value: 100 });
  assert.deepEqual(store.getters.getLimitSitemap, urls);
});
