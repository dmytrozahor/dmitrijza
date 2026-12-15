// Generates the site icons in public/ from the alpaca mark in src/lib/alpaca.mjs.
// Run: node scripts/make-icons.mjs   (outputs are committed; rerun only when the design changes)
import fs from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { alpacaSvg, ACCENT } from '../src/lib/alpaca.mjs';

const PAPER = '#fafaf9';
const out = (f) => new URL(`../public/${f}`, import.meta.url);
const png = (svg, size) => new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng();

// ICO with embedded PNG images (supported by all current browsers and Windows Vista+).
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(size >= 256 ? 0 : size, e);
    header.writeUInt8(size >= 256 ? 0 : size, e + 1);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((i) => i.data)]);
}

// Browser tabs show the SVG at 16-32 px, so it uses the closer crop (bigger head).
fs.writeFileSync(out('favicon.svg'), alpacaSvg({ zoom: 1.3 }) + '\n');

// At 16 px the head is enlarged further and the eye dropped (it would be a single muddy pixel).
const icoSizes = [
  { size: 16, svg: alpacaSvg({ zoom: 1.45, eye: false, radius: 10 }) },
  { size: 32, svg: alpacaSvg({ zoom: 1.3 }) },
  { size: 48, svg: alpacaSvg({ zoom: 1.2 }) },
];
fs.writeFileSync(out('favicon.ico'), ico(icoSizes.map(({ size, svg }) => ({ size, data: png(svg, size) }))));

// Apple: no transparency, a small paper-coloured margin around the square.
const apple = alpacaSvg({ zoom: 1.15 }).replace(
  /^<svg([^>]*)>([\s\S]*)<\/svg>$/,
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4.5 -4.5 73 73"><rect x="-4.5" y="-4.5" width="73" height="73" fill="${PAPER}"/><svg viewBox="0 0 64 64" width="64" height="64">$2</svg></svg>`,
);
fs.writeFileSync(out('apple-touch-icon.png'), png(apple, 180));
fs.writeFileSync(out('icon-192.png'), png(alpacaSvg({ zoom: 1.15 }), 192));
fs.writeFileSync(out('icon-512.png'), png(alpacaSvg({ zoom: 1.15 }), 512));
// Maskable: full-bleed violet (Android crops it to a circle or squircle); the head sits inside the
// central safe zone at a smaller zoom.
fs.writeFileSync(out('icon-maskable-512.png'), png(alpacaSvg({ zoom: 0.95, radius: 0, background: ACCENT }), 512));

// Telegram channel picture: large, full-bleed square; Telegram crops it to a circle, so the head sits well inside.
fs.writeFileSync(out('telegram-avatar.png'), png(alpacaSvg({ zoom: 1.0, radius: 0, background: ACCENT }), 2048));

fs.writeFileSync(
  out('site.webmanifest'),
  JSON.stringify(
    {
      name: 'Dmytro Zahorodnii',
      short_name: 'dz',
      start_url: '/',
      display: 'standalone',
      theme_color: PAPER,
      background_color: PAPER,
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    null,
    2,
  ) + '\n',
);
console.log('Icons written to public/.');
