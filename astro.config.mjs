// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeFigures from './src/lib/rehype-figures.mjs';
import rehypeParts from './src/lib/rehype-parts.mjs';
import rehypeTables from './src/lib/rehype-tables.mjs';
import rehypeCharts from './src/lib/rehype-charts.mjs';
import remarkCharts, { chartCheck } from './src/lib/remark-charts.mjs';
import remarkDarkImages from './src/lib/remark-dark-images.mjs';
import { postDates } from './src/lib/post-dates.mjs';

const dates = postDates();
const buildTime = new Date();

// SITE and BASE are injected by the GitHub Pages workflow (actions/configure-pages).
// Locally they fall back to the custom domain: https://dmytrozah.dev
export default defineConfig({
  site: process.env.SITE ?? 'https://dmytrozah.dev',
  base: process.env.BASE ?? '',
  integrations: [
    chartCheck(),
    sitemap({
      // Leave out the single-language pages (/<slug>/<lang>/); they are noindex and point to ?lang=.
      // Leave out per-language alias pages and the list view of /articles/ (noindex; the tiles are canonical).
      filter: (page) => !/\/(articles|blog)\/[^/]+\/(en|uk|de)\/$/.test(page) && !/\/(articles\/list|search)\//.test(page),
      // <lastmod>: a post's `updated ?? date`; other pages the build time.
      serialize(item) {
        const pathname = new URL(item.url).pathname.replace(process.env.BASE ?? '', '') || '/';
        item.lastmod = (dates.get(pathname) ?? buildTime).toISOString();
        return item;
      },
    }),
  ],
  devToolbar: { enabled: false },
  markdown: {
    // $inline$ and $$block$$ LaTeX in Markdown, rendered at build time with KaTeX.
    remarkPlugins: [remarkMath, remarkCharts, remarkDarkImages],
    rehypePlugins: [rehypeKatex, rehypeFigures, rehypeCharts, rehypeTables, rehypeParts],
    shikiConfig: { themes: { light: 'github-light', dark: 'dracula' } },
  },
});
