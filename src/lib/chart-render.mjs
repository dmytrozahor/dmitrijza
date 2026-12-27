import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { inflateSync } from 'node:zlib';
import { Resvg } from '@resvg/resvg-js';
import * as vega from 'vega';
import { compile } from 'vega-lite';

/**
 * Vega-Lite spec -> house-style chart, at build time (docs/charts.md). Nothing of Vega reaches the reader:
 * the page gets SVGs whose marks carry data-tip (the contract of src/scripts/charts.ts) and a light and a
 * dark PNG for readers without JavaScript and Telegram Instant View.
 */
const WIDE = 720;
const NARROW = 380; // phones get their own rendering, so labels stay readable instead of shrinking
const require = createRequire(import.meta.url);

// ---- palette: the --ch-* variables in global.css are the only place colours are defined ----
const css = readFileSync(resolve('src/styles/global.css'), 'utf8');
const palettes = [...css.matchAll(/(:root(?:\[data-theme='dark'\])?) \{\s*(--ch-bg:[^}]*)\}/g)].map((m) =>
  Object.fromEntries([...m[2].matchAll(/--ch-([\w-]+):\s*(#[0-9a-f]{6})/gi)].map(([, k, v]) => [k, v.toLowerCase()])),
);
if (palettes.length !== 2) throw new Error('charts: expected a light and a dark --ch-* block in global.css');
const [light, dark] = palettes;

const config = (c) => ({
  background: c.bg,
  padding: 12,
  countTitle: 'Count',
  font: 'Inter',
  view: { stroke: null },
  axis: {
    labelColor: c.muted, titleColor: c.muted, gridColor: c.grid, domainColor: c.axis, tickColor: c.axis,
    labelFontSize: 12, titleFontSize: 12, titleFontWeight: 600, titlePadding: 10, labelPadding: 6,
  },
  axisQuantitative: { domain: false, ticks: false, tickCount: 5 },
  axisBand: { grid: false, ticks: false, labelAngle: 0 },
  legend: { labelColor: c.muted, titleColor: c.muted, labelFontSize: 12, titleFontSize: 12, orient: 'top', symbolSize: 90 },
  title: { color: c.text, subtitleColor: c.muted, fontSize: 15, fontWeight: 600, subtitleFontSize: 12, anchor: 'start', frame: 'group', offset: 14 },
  header: { labelColor: c.muted, titleColor: c.muted, labelFontSize: 12, titleFontSize: 12 },
  text: { color: c.muted, fontSize: 12 },
  mark: { color: c.accent },
  bar: { cornerRadiusEnd: 3 },
  // Lines carry invisible points: they hold the tooltips and show up when read.
  line: { strokeWidth: 2, point: { opacity: 0 } },
  area: { fillOpacity: 0.25, line: true, point: { opacity: 0 } },
  point: { filled: true, size: 64 },
  circle: { size: 64, opacity: 0.85 },
  rule: { color: c.faint },
  boxplot: { size: 28, median: { color: c.bg } },
  errorbar: { rule: { color: c.text } },
  range: {
    category: [1, 2, 3, 4, 5].map((i) => c[`s${i}`]),
    ordinal: [c.seq0, c.accent],
    heatmap: [c.seq0, c.accent],
    ramp: [c.seq0, c.accent],
    diverging: [c.s2, c.grid, c.s1],
  },
});

// Without a canvas Vega guesses 0.8 em per character, far too wide for Inter.
vega.textMetrics.width = (item, text) => {
  let em = 0;
  for (const ch of String(text ?? item.text ?? '')) em += /[ilj.,:;'|! ]/.test(ch) ? 0.29 : /[mwMWШЩЖЮшщжю@%]/.test(ch) ? 0.88 : /[A-ZА-ЯІЇЄ]/.test(ch) ? 0.68 : 0.58;
  return em * (item.fontSize ?? 11);
};

/** Read local data files into the spec, so the output depends on nothing else. */
function inlineData(node, dir) {
  if (Array.isArray(node)) return node.map((n) => inlineData(n, dir));
  if (!node || typeof node !== 'object') return node;
  const out = {};
  for (const [k, v] of Object.entries(node)) {
    if (k === 'data' && typeof v?.url === 'string') {
      if (/^[a-z]+:/i.test(v.url)) throw new Error(`data must be a file in the repository, not ${v.url}`);
      const type = v.format?.type ?? v.url.split('.').pop();
      const text = readFileSync(resolve(dir, v.url), 'utf8');
      const { url: _, ...rest } = v;
      out[k] = { ...rest, values: type === 'json' ? JSON.parse(text) : text, format: { ...v.format, type } };
    } else out[k] = k === 'values' ? v : inlineData(v, dir);
  }
  return out;
}

const composed = (s) => ['facet', 'hconcat', 'vconcat', 'concat', 'repeat'].some((k) => k in s) || ['row', 'column', 'facet'].some((k) => k in (s.encoding ?? {}));

async function toSvg(spec, palette, width) {
  const own = width ? { width, autosize: { type: 'fit-x', contains: 'padding' } } : {};
  const warnings = [];
  const logger = { warn: (...a) => (warnings.push(a.join(' ')), logger), info: () => logger, debug: () => logger, error: (...a) => { throw new Error(a.join(' ')); }, level: () => logger };
  const house = config(palette);
  const { spec: vg } = compile({ ...spec, ...own, config: vega.mergeConfig({}, house, spec.config ?? {}) }, { logger });
  vega.setRandom(vega.randomLCG(1)); // sampled data must look the same in every build
  const view = new vega.View(vega.parse(vg), { renderer: 'none', logger });
  try {
    // Both are about how Vega fits the chart, not about the author's spec.
    return { svg: await view.toSVG(), warnings: warnings.filter((w) => !/^(Dropping "fit|Infinite extent)/.test(w)) };
  } finally {
    view.finalize();
  }
}

/** Two renderings of one chart that differ only in colour -> one SVG that follows the site theme. */
function themed(a, b) {
  const re = /(fill|stroke|stop-color)="([^"]+)"/g;
  const other = [...b.matchAll(re)];
  let i = 0;
  const names = Object.keys(light);
  const out = a.replace(re, (all, attr, x) => {
    const y = other[i++]?.[2];
    if (y === undefined || x === y || x.startsWith('url(')) return all;
    const token = names.find((k) => light[k] === x && dark[k] === y);
    return `${attr}="${token ? `var(--ch-${token})` : `light-dark(${x}, ${y})`}"`;
  });
  if (i !== other.length) throw new Error('light and dark renderings differ in more than colour');
  return out;
}

/** "a: 0.128844247; b: 2" -> "a: 0.1288 · b: 2"; a box lists its five numbers once. */
function tipText(label) {
  let parts = label.split('; ');
  const box = parts.map((p) => /^Median of (.+?): /.exec(p)?.[1]).find(Boolean);
  if (box) parts = parts.filter((p) => !p.startsWith(`${box}: `) && !/^(upper|lower)_box_/.test(p));
  return parts.join(' · ').replace(/-?\d+\.\d{3,}(?![\d-])/g, (n) => String(Number(Number(n).toPrecision(4))));
}

/** Vega describes every mark in aria-label; turn that into the data-tip that the page script shows. */
function tips(svg) {
  return svg.replace(/<(path|text|rect|image)\b([^>]*?)\saria-label="([^"]*)"([^>]*)>/g, (all, tag, pre, label, post) => {
    const rest = pre + post;
    const kind = /aria-roledescription="([^"]*)"/.exec(rest)?.[1] ?? '';
    // A whole line or area describes only its first point: its (invisible) points carry the values.
    if (/line|area|trail|title|legend|axis/.test(kind)) return all;
    const ghost = /\sopacity="0"/.test(rest) ? ' data-ghost=""' : '';
    const clean = rest.replace(/\s(aria-roledescription|role)="[^"]*"/g, '');
    const self = clean.endsWith('/') ? ['/', clean.slice(0, -1)] : ['', clean];
    return `<${tag}${self[1]} data-tip="${tipText(label)}"${ghost}${self[0]}>`;
  });
}

// ---- PNG: resvg needs plain TrueType, @fontsource ships WOFF (zlib-packed tables) ----
let fontFiles;
function fonts() {
  if (fontFiles) return fontFiles;
  const dir = join(tmpdir(), 'dmytrozah-chart-fonts');
  mkdirSync(dir, { recursive: true });
  fontFiles = ['latin', 'latin-ext', 'cyrillic'].flatMap((set) =>
    [400, 600].map((w) => {
      const out = join(dir, `${set}-${w}.ttf`);
      const woff = readFileSync(require.resolve(`@fontsource/inter/files/inter-${set}-${w}-normal.woff`));
      const n = woff.readUInt16BE(12);
      const head = Buffer.alloc(12 + 16 * n);
      woff.copy(head, 0, 4, 8);
      head.writeUInt16BE(n, 4);
      const p = Math.floor(Math.log2(n));
      head.writeUInt16BE(16 << p, 6);
      head.writeUInt16BE(p, 8);
      head.writeUInt16BE(16 * n - (16 << p), 10);
      const parts = [head];
      let at = head.length;
      for (let i = 0; i < n; i++) {
        const e = 44 + 20 * i;
        const [offset, packed, size] = [4, 8, 12].map((d) => woff.readUInt32BE(e + d));
        const raw = woff.subarray(offset, offset + packed);
        const table = packed < size ? inflateSync(raw) : raw;
        woff.copy(head, 12 + 16 * i, e, e + 4);
        woff.copy(head, 16 + 16 * i, e + 16, e + 20);
        head.writeUInt32BE(at, 20 + 16 * i);
        head.writeUInt32BE(size, 24 + 16 * i);
        const pad = Buffer.alloc((4 - (size % 4)) % 4);
        parts.push(table, pad);
        at += size + pad.length;
      }
      writeFileSync(out, Buffer.concat(parts));
      return out;
    }),
  );
  return fontFiles;
}
const toPng = (svg) =>
  new Resvg(svg, { fitTo: { mode: 'zoom', value: 2 }, font: { fontFiles: fonts(), loadSystemFonts: false, defaultFontFamily: 'Inter' } }).render().asPng();

/** Render a spec; writes the PNGs to public/charts/ and returns what the page needs. */
export async function renderChart(raw, dir) {
  const { $schema: _, ...spec } = inlineData(raw, dir);
  const fixed = composed(spec) || typeof spec.width === 'number';
  const id = 'c' + createHash('sha256').update(JSON.stringify([spec, light, dark, WIDE, NARROW])).digest('hex').slice(0, 10);
  const svgs = [];
  let warnings = [];
  for (const [size, width] of fixed ? [['all', undefined]] : [['wide', WIDE], ['narrow', NARROW]]) {
    const [l, d] = [await toSvg(spec, light, width), await toSvg(spec, dark, width)];
    warnings = l.warnings;
    if (size !== 'narrow') {
      mkdirSync('public/charts', { recursive: true });
      for (const [name, s] of [[id, l.svg], [`${id}-dark`, d.svg]]) {
        const file = `public/charts/${name}.png`;
        if (!existsSync(file)) writeFileSync(file, toPng(s));
      }
    }
    const pre = `${id}-${size}-`;
    svgs.push({
      size,
      svg: tips(themed(l.svg, d.svg))
        .replace(/\sid="([^"]+)"/g, ` id="${pre}$1"`)
        .replace(/url\(#([^)]+)\)/g, `url(#${pre}$1)`),
    });
  }
  const [, w, h] = /viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(svgs[0].svg);
  return { id, svgs, warnings, width: Math.round(w), height: Math.round(h) };
}
