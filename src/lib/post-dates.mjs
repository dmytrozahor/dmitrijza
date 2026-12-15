// Reads post dates from front-matter at config time, for the sitemap's <lastmod>.
// Returns a map from site path ("/articles/<id>/") to the post's last change (updated ?? date).
import fs from 'node:fs';
import path from 'node:path';

const field = (fm, name) => fm.match(new RegExp(`^${name}:[ \\t]*['"]?([^'"\\r\\n]+?)['"]?[ \\t]*\\r?$`, 'm'))?.[1];

export function postDates(root = 'content') {
  const dates = new Map();
  for (const kind of ['articles', 'blog']) {
    const dir = path.join(root, kind);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir, { recursive: true })) {
      if (!String(file).endsWith('.md')) continue;
      const text = fs.readFileSync(path.join(dir, String(file)), 'utf8');
      const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
      if (!fm) continue;
      const when = new Date(field(fm, 'updated') ?? field(fm, 'date') ?? '');
      if (Number.isNaN(when.valueOf())) continue;
      // Same id rule as Astro's glob loader: path without extension, lower-cased, spaces to dashes.
      const id = String(file).replace(/\\/g, '/').replace(/\.md$/, '').toLowerCase().replace(/\s+/g, '-');
      dates.set(`/${kind}/${id}/`, when);
    }
  }
  return dates;
}
