import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';

/**
 * Interactive charts: when an article image `./images/name.png` has `name.svg` next to it (written by
 * the house chart helper, site-dev/charts/house.py), the SVG is shipped in a <template> after the image.
 * The page script swaps it in: text in the site's fonts, colours that follow the theme (--ch-* variables)
 * and a tooltip on every bar or region that has data-tip. Without JavaScript, in RSS and in Telegram
 * Instant View the PNG (and its dark twin) stays.
 */
const isImg = (n) => n?.type === 'element' && n.tagName === 'img';

export default function rehypeCharts() {
  return (tree, file) => {
    const dir = file.path ? dirname(file.path) : undefined;
    if (!dir) return;
    const walk = (parent) => {
      const kids = parent.children;
      if (!Array.isArray(kids)) return;
      for (let i = 0; i < kids.length; i++) {
        const node = kids[i];
        if (!isImg(node)) {
          if (node.type === 'element') walk(node);
          continue;
        }
        const src = String(node.properties?.src ?? '');
        if (!/\.(png|jpe?g|webp)$/i.test(src) || /^[a-z]+:/i.test(src) || /-dark\.[a-z]+$/i.test(src)) continue;
        const svgPath = resolve(dir, decodeURI(src.replace(/\.[a-z]+$/i, '.svg')));
        if (!existsSync(svgPath)) continue;
        // Ids inside the SVG (clip paths, bars) get a per-chart prefix so charts on one page never clash.
        const pre = basename(svgPath, '.svg').replace(/[^a-z0-9-]/gi, '') + '-';
        let svg = readFileSync(svgPath, 'utf8')
          .replace(/\sid="([^"]+)"/g, ` id="${pre}$1"`)
          .replace(/url\(#([^)]+)\)/g, `url(#${pre}$1)`)
          .replace(/(xlink:)?href="#([^"]+)"/g, (_, x = '', id) => `${x}href="#${pre}${id}"`);
        const alt = String(node.properties?.alt ?? '').replace(/"/g, '&quot;');
        svg = svg.replace(/<svg\b/, `<svg role="img" aria-label="${alt}" focusable="false"`);
        // After the image, or after its dark twin when there is one.
        let at = i + 1;
        if (isImg(kids[at]) && /-dark\.[a-z]+$/i.test(String(kids[at].properties?.src ?? ''))) at++;
        kids.splice(at, 0, { type: 'raw', value: `<template class="ichart-src">${svg}</template>` });
        i = at;
      }
    };
    walk(tree);
  };
}
