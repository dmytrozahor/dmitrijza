// Generates the site icons in public/ from one design: a solid violet rounded square with a white "dz".
// The letters are converted to paths (via satori), so the SVG needs no font.
// Run: node scripts/make-icons.mjs   (outputs are committed; rerun only when the design changes)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

const require = createRequire(import.meta.url);
const ACCENT = '#4c2fb3';
const PAPER = '#fafaf9';
const out = (f) => new URL(`../public/${f}`, import.meta.url);

const font = fs.readFileSync(require.resolve('@fontsource/inter/files/inter-latin-700-normal.woff'));

/** SVG of the mark. `inset` shrinks the square inside the canvas (for maskable/apple icons). */
async function markSvg({ size = 64, inset = 0, radius = 0.2, background, scale = 0.56 } = {}) {
  const box = size - inset * 2;
  const svg = await satori(
    {
      type: 'div',
      props: {
        style: {
          width: size,
          height: size,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: background ?? 'transparent',
        },
        children: {
          type: 'div',
          props: {
            style: {
              width: box,
              height: box,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: ACCENT,
              borderRadius: Math.round(box * radius),
              color: '#fff',
              fontFamily: 'Inter',
              fontWeight: 700,
              fontSize: Math.round(box * scale),
              letterSpacing: -box * 0.02,
              // Optical centring: the x-height letters sit a touch high without this.
              paddingTop: Math.round(box * 0.02),
            },
            children: 'dz',
          },
        },
      },
    },
    { width: size, height: size, fonts: [{ name: 'Inter', data: font, weight: 700, style: 'normal' }] },
  );
  return svg;
}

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
    header.writeUInt8(0, e + 2);
    header.writeUInt8(0, e + 3);
    header.writeUInt16LE(1, e + 4);
    header.writeUInt16LE(32, e + 6);
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((i) => i.data)]);
}

// The SVG is what browsers show in tabs (at 16-32 px), so it uses the larger tab lettering too.
const favicon = await markSvg({ size: 64, scale: 0.64, radius: 0.18 });
fs.writeFileSync(out('favicon.svg'), favicon);

// Small sizes are rendered from a design at that size, so the letters snap to the pixel grid better.
// Tiny sizes get bigger letters and smaller corners so "dz" stays readable in a browser tab.
const small = await Promise.all(
  [16, 32, 48].map(async (s) => ({ size: s, data: png(await markSvg({ size: s, scale: s <= 32 ? 0.66 : 0.6, radius: 0.16 }), s) })),
);
fs.writeFileSync(out('favicon.ico'), ico(small));

// Apple: no transparency, a little paper-coloured margin around the square.
fs.writeFileSync(out('apple-touch-icon.png'), png(await markSvg({ size: 180, inset: 12, background: PAPER }), 180));
fs.writeFileSync(out('icon-192.png'), png(await markSvg({ size: 192 }), 192));
fs.writeFileSync(out('icon-512.png'), png(await markSvg({ size: 512 }), 512));
// Maskable: full-bleed violet with the letters inside the central 80 % safe zone.
fs.writeFileSync(
  out('icon-maskable-512.png'),
  png(await markSvg({ size: 512, inset: 0, radius: 0, background: ACCENT }), 512),
);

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
