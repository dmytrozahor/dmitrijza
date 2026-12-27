// Build-time side of the charts: the static HTML that ships in the page, and a PNG of the same chart
// for places without SVG (Telegram Instant View).
import * as Plot from '@observablehq/plot';
import { parseHTML } from 'linkedom';
import { Resvg } from '@resvg/resvg-js';
import { inflateSync } from 'node:zlib';
import { readFileSync, readdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import css from '../styles/global.css?raw';
import { draw, initialValues, showValue, toSlider, STATIC_WIDTH, type Drawn } from './draw';
import { c, isChoice, tr, type ChartDef, type FrameText, type Text } from './define';
import { diagramInfo, drawDiagram, isDiagram, type DiagramDef } from './diagram';
import { loadChart } from './registry';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const newDocument = () => parseHTML('<!doctype html><html><body></body></html>').document as unknown as Document;

const frameText = (def: ChartDef | DiagramDef, lang: string): FrameText => ({ ...def, ...def.i18n?.[lang] });

const drawStatic = (def: ChartDef, lang: string, width: number) =>
  draw(Plot, def, { width, v: initialValues(def), lang, document: newDocument() });

const reset: Text = { en: 'Reset', uk: 'Скинути', de: 'Zurücksetzen' };

export interface Slot {
  name: string;
  alt: string;
  lang: string;
  caption?: string;
  png: string;
}

export async function chartHtml({ name, alt, lang, caption, png }: Slot): Promise<string> {
  const def = await loadChart(name);
  if (isDiagram(def)) {
    const both = [false, true].map((narrow) => drawDiagram(def, lang, narrow, name).svg).join('');
    return figure({ name, alt, lang, caption, png }, frameText(def, lang), {
      kind: 'diagram',
      plot: both,
      below: diagramInfo(def, lang, name),
    });
  }
  const panels = drawStatic(def, lang, STATIC_WIDTH)
    .map((p, i) => {
      const svg = p.svg.outerHTML
        // Clip-path ids are only unique within one render; give them the chart's name.
        .replace(/\bid="([^"]+)"/g, `id="${name}-${i}-$1"`)
        .replace(/url\(#([^)]+)\)/g, `url(#${name}-${i}-$1)`);
      return `<div class="chart-panel" style="flex:${p.width} 1 0">${p.title ? `<p class="chart-panel-title">${esc(p.title)}</p>` : ''}${svg}</div>`;
    })
    .join('');
  const controls = Object.entries(def.controls ?? {})
    .map(([key, ctl]) => {
      if (isChoice(ctl)) {
        const options = ctl.options.map(
          (o, i) => `<label><input type="radio" name="${esc(`${name}-${key}`)}" data-key="${esc(key)}" value="${i}"${i === ctl.value ? ' checked' : ''}><span>${esc(tr(o, lang))}</span></label>`,
        );
        return `<fieldset class="chart-choice"><legend>${esc(tr(ctl.label, lang))}</legend>${options.join('')}</fieldset>`;
      }
      const attrs = `min="${toSlider(ctl, ctl.min)}" max="${toSlider(ctl, ctl.max)}" step="${ctl.step ?? 'any'}" value="${toSlider(ctl, ctl.value)}"`;
      return `<label><span>${esc(tr(ctl.label, lang))}</span><output>${esc(showValue(ctl, ctl.value))}</output><input type="range" data-key="${esc(key)}" ${attrs}></label>`;
    })
    .join('');
  const readout = def.readout?.(initialValues(def), lang).map((l) => `<span${l.color ? ` style="color:${l.color}"` : ''}>${esc(l.text)}</span>`);

  return figure({ name, alt, lang, caption, png }, frameText(def, lang), {
    kind: def.controls || def.live ? 'live' : undefined,
    above: controls && `<div class="chart-controls" hidden>${controls}<button type="button" class="chart-reset">${tr(reset, lang)}</button></div>`,
    plot: panels,
    below: readout && `<p class="chart-readout" aria-live="polite">${readout.join('')}</p>`,
  });
}

interface Parts {
  /** live: redrawn in the browser; diagram: boxes to pick. */
  kind?: 'live' | 'diagram';
  above?: string;
  plot: string;
  below?: string;
}

/** The frame around every chart and diagram. */
function figure({ name, alt, lang, caption, png }: Slot, f: FrameText, { kind, above, plot, below }: Parts) {
  return [
    `<figure class="chart-fig${kind === 'diagram' ? ' dg' : ''}" data-chart="${esc(name)}" data-chart-lang="${esc(lang)}"${kind ? ` data-${kind}` : ''}>`,
    `<div class="chart-head">`,
    f.eyebrow ? `<p class="chart-eyebrow">${esc(f.eyebrow)}</p>` : '',
    `<p class="chart-title">${esc(f.title)}</p>`,
    f.subtitle ? `<p class="chart-subtitle">${esc(f.subtitle)}</p>` : '',
    `</div>`,
    above,
    `<div class="chart-plot" role="group" aria-label="${esc(alt)}" data-pagefind-ignore>${plot}</div>`,
    below,
    `<div class="chart-foot"><span>${esc(f.source ?? '')}</span><span class="chart-mark">DMYTROZAH.DEV</span></div>`,
    // Never shown on the page: readers that drop SVG (Telegram Instant View) use this picture.
    `<img class="chart-png" src="${esc(png)}" alt="${esc(alt)}" loading="lazy" hidden>`,
    caption ? `<figcaption>${esc(caption)}</figcaption>` : '',
    `</figure>`,
  ]
    .filter(Boolean)
    .join('');
}

// ---------- PNG ----------

// The light palette, read from the stylesheet so there is one place to change a colour.
const palette = new Map([...css.slice(css.indexOf('--ch-bg:')).split('}')[0].matchAll(/(--ch-[\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1], m[2]]));
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const flatten = (svg: string) =>
  svg
    .replace(/var\((--ch-[\w-]+)\)/g, (_, v) => palette.get(v) ?? '#000000')
    .replace(/color-mix\(in srgb, (#\w{6}) ([\d.]+)%, (#\w{6})\)/g, (_, a, p, b) => {
      const [A, B] = [rgb(a), rgb(b)];
      return `rgb(${A.map((x, i) => Math.round((x * p + B[i] * (100 - p)) / 100)).join(',')})`;
    });

// resvg reads TrueType only, and the installed font packages are WOFF: unpack them once.
function woffToTtf(woff: Buffer): Buffer {
  const n = woff.readUInt16BE(12);
  const tables = Array.from({ length: n }, (_, i) => {
    const at = 44 + i * 20;
    const [offset, packed, size] = [4, 8, 12].map((d) => woff.readUInt32BE(at + d));
    const raw = woff.subarray(offset, offset + packed);
    return { tag: woff.subarray(at, at + 4), sum: woff.readUInt32BE(at + 16), data: packed < size ? inflateSync(raw) : raw };
  });
  const head = Buffer.alloc(12 + 16 * n);
  woff.copy(head, 0, 4, 8);
  const log = Math.floor(Math.log2(n));
  head.writeUInt16BE(n, 4);
  head.writeUInt16BE(16 * 2 ** log, 6);
  head.writeUInt16BE(log, 8);
  head.writeUInt16BE(16 * (n - 2 ** log), 10);
  let at = head.length;
  const body = tables.map(({ tag, sum, data }, i) => {
    const rec = 12 + 16 * i;
    tag.copy(head, rec);
    head.writeUInt32BE(sum, rec + 4);
    head.writeUInt32BE(at, rec + 8);
    head.writeUInt32BE(data.length, rec + 12);
    const padded = Buffer.concat([data, Buffer.alloc((4 - (data.length % 4)) % 4)]);
    at += padded.length;
    return padded;
  });
  return Buffer.concat([head, ...body]);
}

let fontFiles: string[] | undefined;
function fonts() {
  if (fontFiles) return fontFiles;
  const require = createRequire(join(process.cwd(), 'package.json'));
  const dir = dirname(require.resolve('@fontsource/inter/files/inter-latin-400-normal.woff'));
  const out = mkdtempSync(join(tmpdir(), 'chart-fonts-'));
  return (fontFiles = readdirSync(dir)
    .filter((f) => /^inter-(latin|latin-ext|greek|cyrillic)-(400|600)-normal\.woff$/.test(f))
    .map((f) => {
      const file = join(out, f.replace('.woff', '.ttf'));
      writeFileSync(file, woffToTtf(readFileSync(join(dir, f))));
      return file;
    }));
}

/** Break text into lines of at most `max` characters. */
function wrap(text: string, max: number) {
  const lines = [''];
  for (const word of text.split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last && last.length + word.length + 1 > max) lines.push(word);
    else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}

function diagramPanel(def: DiagramDef, lang: string, name: string): Drawn {
  const { svg, width } = drawDiagram(def, lang, false, name);
  return { svg: parseHTML(svg).document.querySelector('svg') as unknown as SVGSVGElement, width };
}

export async function chartPng(name: string, lang: string): Promise<Buffer> {
  const def = await loadChart(name);
  const f = frameText(def, lang);
  const pad = 24;
  const W = STATIC_WIDTH + 2 * pad;
  let y = pad;
  const out: string[] = [`<rect x="${pad}" y="${y}" width="32" height="3" fill="var(--ch-accent)"/>`];
  const text = (s: string, max: number, size: number, line: number, attrs: string) => {
    for (const l of wrap(s, max)) {
      y += line;
      out.push(`<text x="${pad}" y="${y}" font-size="${size}" ${attrs}>${esc(l)}</text>`);
    }
  };
  y += 6;
  if (f.eyebrow) text(f.eyebrow.toUpperCase(), 80, 12, 20, 'font-weight="600" letter-spacing="0.8" fill="var(--ch-accent)"');
  y += 4;
  text(f.title, 62, 21, 27, 'font-weight="600" fill="var(--ch-text)"');
  y += 2;
  if (f.subtitle) text(f.subtitle, 98, 14, 20, 'fill="var(--ch-muted)"');
  y += 14;
  const panels: Drawn[] = isDiagram(def) ? [diagramPanel(def, lang, name)] : drawStatic(def, lang, STATIC_WIDTH);
  const titled = panels.some((p) => p.title);
  let x = pad;
  let tallest = 0;
  for (const p of panels) {
    if (p.title) out.push(`<text x="${x}" y="${y + 14}" font-size="14" font-weight="600" fill="var(--ch-text)">${esc(p.title)}</text>`);
    p.svg.querySelector('style')?.remove(); // page-only rules
    p.svg.setAttribute('x', String(x));
    p.svg.setAttribute('y', String(y + (titled ? 22 : 0)));
    p.svg.setAttribute('font-family', 'Inter');
    p.svg.setAttribute('font-size', '13');
    p.svg.setAttribute('overflow', 'visible');
    p.svg.setAttribute('color', c.muted);
    out.push(p.svg.outerHTML);
    tallest = Math.max(tallest, Number(p.svg.getAttribute('height')));
    x += p.width + 28;
  }
  y += tallest + (titled ? 22 : 0) + 6;
  const readout = isDiagram(def) ? undefined : def.readout?.(initialValues(def), lang);
  for (const l of readout ?? []) text(l.text, 100, 13, 20, `fill="${l.color ?? 'var(--ch-text)'}"`);
  y += 12;
  out.push(`<line x1="${pad}" x2="${W - pad}" y1="${y}" y2="${y}" stroke="var(--ch-grid)"/>`);
  out.push(`<text x="${W - pad}" y="${y + 20}" font-size="11" text-anchor="end" letter-spacing="0.5" fill="var(--ch-faint)">DMYTROZAH.DEV</text>`);
  y += 2;
  text(f.source ?? '', 92, 11.5, 18, 'fill="var(--ch-faint)"');
  y += pad;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${y}" viewBox="0 0 ${W} ${y}" font-family="Inter"><rect width="100%" height="100%" fill="var(--ch-bg)"/>${out.join('')}</svg>`;
  return new Resvg(flatten(svg), {
    fitTo: { mode: 'zoom', value: 2 },
    font: { fontFiles: fonts(), loadSystemFonts: true, defaultFontFamily: 'Inter' },
  })
    .render()
    .asPng();
}

