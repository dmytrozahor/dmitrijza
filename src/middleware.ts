import { defineMiddleware } from 'astro:middleware';
import { parseHTML } from 'linkedom';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

// Fills the chart markers left by src/lib/remark-charts.mjs. Runs in `astro dev` and, for this static
// site, once per page during the build.
const slot = /<div data-chart-slot="[^>]*><\/div>/g;

export const onRequest = defineMiddleware(async (_, next) => {
  const response = await next();
  if (!response.headers.get('content-type')?.includes('text/html')) return response;
  const html = await response.text();
  const parts = [...html.matchAll(slot)];
  let out = html;
  if (parts.length) {
    const { chartHtml } = await import('./charts/server');
    out = '';
    let at = 0;
    for (const m of parts) {
      const { chartSlot: name, lang, alt, caption } = parseHTML(m[0]).document.querySelector('div')!.dataset as Record<string, string>;
      out += html.slice(at, m.index) + (await chartHtml({ name, lang, alt, caption, png: `${base}/charts/${name}.${lang}.png` }));
      at = m.index + m[0].length;
    }
    out += html.slice(at);
  }
  return new Response(out, { status: response.status, headers: response.headers });
});
