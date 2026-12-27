import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { renderChart } from './chart-render.mjs';

/**
 * Charts from Vega-Lite specs (docs/charts.md), in two spellings:
 *   ```vega-lite caption="…"          a spec in the article; its "description" is the alt text
 *   ![alt](./charts/name.vl.json "Caption")   a spec in a file, e.g. shared by the translations
 * Both become a <figure> with the same markup as the house SVG charts (rehype-charts.mjs).
 */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// Astro only logs a post it cannot render and leaves it out of the site; this stops the build instead.
const failures = [];
export const chartCheck = () => ({
  name: 'chart-check',
  hooks: {
    'astro:build:done': () => {
      if (failures.length) throw new Error(failures.join('\n'));
    },
  },
});

export default function remarkCharts() {
  return async (tree, file) => {
    const dir = file.path ? dirname(file.path) : '.';
    const jobs = [];
    const walk = (parent) => {
      (parent.children ?? []).forEach((node, i) => {
        if (node.type === 'code' && node.lang === 'vega-lite') {
          jobs.push({ parent, i, where: dir, json: node.value, caption: /caption="([^"]*)"/.exec(node.meta ?? '')?.[1] });
        } else if (node.type === 'paragraph' && node.children.length === 1 && node.children[0].type === 'image' && /\.vl\.json$/.test(node.children[0].url)) {
          const img = node.children[0];
          const path = resolve(dir, decodeURI(img.url));
          jobs.push({ parent, i, where: dirname(path), json: readFileSync(path, 'utf8'), alt: img.alt, caption: img.title });
        } else walk(node);
      });
    };
    walk(tree);

    for (const [n, { parent, i, where, json, alt, caption }] of jobs.entries()) {
      const at = `chart ${n + 1} in ${file.path ?? 'Markdown'}`;
      let label, chart;
      try {
        const spec = JSON.parse(json);
        label = alt || spec.description;
        if (!label) throw new Error('add a "description" (the alt text)');
        chart = await renderChart(spec, where);
      } catch (e) {
        failures.push(`${at}: ${e.message}`);
        throw new Error(failures.at(-1));
      }
      for (const w of chart.warnings) console.warn(`[charts] ${at}: ${w}`);
      const src = `${(process.env.BASE ?? '').replace(/\/$/, '')}/charts/${chart.id}`;
      const img = (suffix, cls) =>
        `<img class="${cls}" src="${src}${suffix}.png" alt="${esc(label)}" width="${chart.width}" height="${chart.height}" loading="lazy" decoding="async">`;
      const svgs = chart.svgs.map(({ size, svg }) => svg.replace('<svg', `<svg data-size="${size}" role="group" aria-label="${esc(label)}" focusable="false"`)).join('');
      parent.children[i] = {
        type: 'html',
        value:
          `<figure class="chart">${img('', 'only-light')}${img('-dark', 'only-dark')}<template class="ichart-src">${svgs}</template>` +
          `${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}</figure>`,
      };
    }
  };
}
