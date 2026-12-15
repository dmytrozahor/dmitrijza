// Share images (Open Graph) rendered at build time: 1200x630 PNG per post plus a site default.
import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { site } from '../site.config';
import { alpacaSvg } from './alpaca.mjs';

// The alpaca symbol beside the name in the card's footer.
const markUri = `data:image/svg+xml;base64,${Buffer.from(alpacaSvg({ zoom: 1.2 })).toString('base64')}`;

const require = createRequire(import.meta.url);
const fontFile = (weight: number) =>
  fs.readFile(require.resolve(`@fontsource/inter/files/inter-latin-${weight}-normal.woff`));

let fonts: Promise<{ name: string; data: Buffer; weight: 400 | 700; style: 'normal' }[]> | undefined;
const loadFonts = () =>
  (fonts ??= Promise.all([fontFile(400), fontFile(700)]).then(([regular, bold]) => [
    { name: 'Inter', data: regular, weight: 400, style: 'normal' },
    { name: 'Inter', data: bold, weight: 700, style: 'normal' },
  ]));

const paper = '#fafaf9';
const ink = '#17171a';
const muted = '#5b5b66';
const accent = '#4c2fb3';

type Node = { type: string; props: Record<string, unknown> & { children?: unknown } };
const h = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
  type,
  props: { style, children },
});

export interface OgCard {
  label: string; // e.g. category or "Blog"
  title: string;
  meta?: string; // e.g. date and reading time
}

export async function renderOg({ label, title, meta }: OgCard): Promise<Buffer> {
  const domain = new URL(import.meta.env.SITE ?? 'https://dmytrozah.dev').host;
  const titleSize = title.length > 90 ? 52 : title.length > 55 ? 62 : 72;

  const tree = h(
    'div',
    {
      width: 1200,
      height: 630,
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '72px 80px',
      background: paper,
      color: ink,
      fontFamily: 'Inter',
      borderTop: `14px solid ${accent}`,
    },
    [
      h('div', { display: 'flex', flexDirection: 'column', width: 1040 }, [
        h(
          'div',
          { fontSize: 26, fontWeight: 700, letterSpacing: 3, textTransform: 'uppercase', color: accent },
          label,
        ),
        h(
          'div',
          { display: 'flex', width: 1040, marginTop: 28, fontSize: titleSize, fontWeight: 700, lineHeight: 1.12, letterSpacing: -1.5 },
          title,
        ),
        meta ? h('div', { marginTop: 28, fontSize: 28, color: muted }, meta) : null,
      ].filter(Boolean)),
      h(
        'div',
        {
          display: 'flex',
          width: 1040,
          justifyContent: 'space-between',
          alignItems: 'center',
          borderTop: '2px solid #e4e4e7',
          paddingTop: 28,
          fontSize: 28,
        },
        [
          h('div', { display: 'flex', alignItems: 'center', gap: 16, fontWeight: 700 }, [
            { type: 'img', props: { src: markUri, width: 48, height: 48, style: { width: 48, height: 48 } } },
            h('div', {}, site.name),
          ]),
          h('div', { color: muted }, domain),
        ],
      ),
    ],
  );

  const svg = await satori(tree as never, { width: 1200, height: 630, fonts: await loadFonts() });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}
