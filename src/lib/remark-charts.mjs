import { basename } from 'node:path';

/**
 * ![alt text](chart:name "optional caption") on its own line places the chart content/charts/name.ts.
 * This leaves only a marker; src/middleware.ts fills in the drawn chart, so editing a chart shows up
 * at once and never gets stuck in Astro's Markdown cache.
 */
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export default function remarkCharts() {
  return (tree, file) => {
    const lang = file.data?.astro?.frontmatter?.lang ?? /\.([a-z]{2})\.md$/.exec(basename(file.path ?? ''))?.[1] ?? 'en';
    const walk = (parent) => {
      parent.children?.forEach((node, i) => {
        const img = node.type === 'paragraph' && node.children.length === 1 ? node.children[0] : undefined;
        if (img?.type !== 'image' || !img.url.startsWith('chart:')) {
          if (node.type === 'image' && node.url.startsWith('chart:')) file.fail(`${node.url} must stand on its own line`, node);
          return walk(node);
        }
        if (!img.alt) file.fail(`${img.url} needs alt text: what the chart shows, with its main numbers`, img);
        parent.children[i] = {
          type: 'html',
          value: `<div data-chart-slot="${esc(img.url.slice(6))}" data-lang="${lang}" data-alt="${esc(img.alt)}" data-caption="${esc(img.title)}"></div>`,
        };
      });
    };
    walk(tree);
  };
}
