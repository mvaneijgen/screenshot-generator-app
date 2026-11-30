const recordId = /^(?:\d+|[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12})$/i;

function urlPattern(url, path) {
  const parts = path.slice(1).split('/');
  if (parts.length > 1 || recordId.test(parts[0])) {
    return '/' + [...parts.slice(0, -1).map(part => recordId.test(part) ? '*' : part), '*'].join('/');
  }
  if (url.search) {
    const keys = [...new Set(url.searchParams.keys())].sort();
    return (path || '/') + '?' + keys.map(key => key + '=*').join('&');
  }
}

// Sitemap entries are already deduplicated and validated as HTTP(S) URLs.
export function groupPages(urls, typesByUrl) {
  const entries = urls.map(href => {
    const url = new URL(href);
    return { href, url, path: url.pathname.replace(/\/+$/, '') };
  });
  const listings = new Set();
  for (const { url, path } of entries) {
    for (let i = path.lastIndexOf('/'); i > 0; i = path.lastIndexOf('/', i - 1)) {
      listings.add(url.origin + path.slice(0, i));
    }
  }

  const groups = new Map();
  const multipleHosts = new Set(entries.map(entry => entry.url.host)).size > 1;
  for (const { href, url, path } of entries) {
    const type = typesByUrl[href];
    const isLanding = !url.search && (!path || listings.has(url.origin + path));
    const group = type === 'page' || isLanding ? undefined : type || urlPattern(url, path);
    const limited = Boolean(group);
    const key = limited ? url.origin + ' ' + group : href;
    const label = group || path || '/';
    if (!groups.has(key)) groups.set(key, { label: multipleHosts ? url.host + ' ' + label : label, limited, urls: [] });
    groups.get(key).urls.push(href);
  }
  return [...groups.values()];
}

export function selectPages(urls, groups, perType, percentage) {
  if (!perType && Number(percentage) === 100) return urls;
  let batches = groups.map(group => perType && group.limited ? group.urls.slice(0, perType) : group.urls);
  const eligible = batches.reduce((sum, batch) => sum + batch.length, 0);
  const budget = Math.max(1, Math.round(eligible * percentage / 100));
  const selected = new Set();
  // Take one from each group before taking a second. Keep the final sitemap order.
  for (let i = 0; batches.length && selected.size < budget; i++) {
    const remaining = [];
    for (const batch of batches) {
      selected.add(batch[i]);
      if (selected.size === budget) break;
      if (batch.length > i + 1) remaining.push(batch);
    }
    batches = remaining;
  }
  return urls.filter(url => selected.has(url));
}
