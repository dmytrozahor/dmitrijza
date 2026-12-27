import type * as PlotNS from '@observablehq/plot';

/**
 * The site's chart system. One file per chart in content/charts/<name>.ts, default-exporting
 * defineChart({...}); Markdown places it with ![alt text](chart:<name>). Drawing is Observable Plot
 * (https://observablehq.com/plot): this layer only adds the house frame, theme, tooltips, sliders,
 * the static version and the PNG. How to write one: docs/charts.md.
 */

/** House colours (--ch-* in global.css), so a chart follows the light and dark theme by itself. */
export const c = {
  bg: 'var(--ch-bg)',
  text: 'var(--ch-text)',
  muted: 'var(--ch-muted)',
  faint: 'var(--ch-faint)',
  grid: 'var(--ch-grid)',
  axis: 'var(--ch-axis)',
  /** The one thing the title talks about. */
  accent: 'var(--ch-accent)',
  /** Everything else. */
  context: 'var(--ch-context)',
  /** Two-sided comparisons: A in amber, B in teal; the soft tints are for uncertainty only. */
  amber: 'var(--ch-ru)',
  teal: 'var(--ch-ua)',
  amberSoft: 'var(--ch-ru_soft)',
  tealSoft: 'var(--ch-ua_soft)',
} as const;

/** A colour mixed into the page background, for ramps and bands: tint(c.accent, 30) is 30% accent. */
export const tint = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, ${c.bg})`;

/** Points of y = f(x) over [from, to], evenly spaced (or evenly on a log axis). */
export function sample(f: (x: number) => number, [from, to]: [number, number], { n = 200, log = false } = {}) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = log ? from * (to / from) ** (i / n) : from + ((to - from) * i) / n;
    return { x, y: f(x) };
  });
}

/** 1234.5 → "1,234.5"; a real minus sign for negative numbers. */
export const fmt = (x: number, digits = 1) =>
  x.toLocaleString('en-US', { maximumFractionDigits: digits }).replace('-', '−');

/** Words in one language, or per article language; English stands in for a missing one. */
export type Text = string | { en: string; uk?: string; de?: string };
export const tr = (t: Text, lang: string) => (typeof t === 'string' ? t : (t[lang as 'en'] ?? t.en));

export type Values = Record<string, number>;

/** Buttons to choose one of; the value is the position in the list. */
export interface Choice {
  label: Text;
  options: Text[];
  value: number;
}

export interface Slider {
  label: Text;
  min: number;
  max: number;
  value: number;
  /** Leave out for a continuous slider. */
  step?: number;
  /** 'log': the slider moves in equal ratios. */
  scale?: 'linear' | 'log';
  format?: (x: number) => string;
}

export type Control = Slider | Choice;
export const isChoice = (ctl: Control): ctl is Choice => 'options' in ctl;

export interface Ctx {
  Plot: typeof PlotNS;
  /** Width in px this panel is drawn at: the article column, or the phone screen. */
  width: number;
  /** Phone: use shorter labels, a smaller left margin, fewer ticks. */
  narrow: boolean;
  /** Current values of the controls. */
  v: Values;
  lang: string;
}

export interface Panel {
  title: string;
  options: PlotNS.PlotOptions;
}

export interface ReadoutLine {
  text: string;
  color?: string;
}

export interface FrameText {
  /** Mono caps line above the title, e.g. "Experiment · round trips". */
  eyebrow?: string;
  /** The finding in one sentence, not a label. */
  title: string;
  /** What is measured, unit, main caveat. */
  subtitle?: string;
  /** Data source(s), with the article's [n] references. */
  source?: string;
}

export interface ChartDef extends FrameText {
  /** Sliders and choices, by name; plot() and readout() get their values in ctx.v. */
  controls?: Record<string, Control>;
  /** Name of the control that a click on the chart sets (to the x value clicked). */
  pick?: string;
  /** The chart uses Plot's own pointer marks (crosshair, tip): load Plot for everyone, not on demand. */
  live?: boolean;
  /** Plot options, or several panels side by side (stacked on phones). */
  plot: (ctx: Ctx) => PlotNS.PlotOptions | Panel[];
  /** Share of the width per panel, e.g. [2, 1]. Equal when left out. */
  widths?: number[];
  /** Lines of text under the chart that follow the controls. */
  readout?: (v: Values, lang: string) => ReadoutLine[];
  /** Frame text in other article languages. */
  i18n?: Partial<Record<string, Partial<FrameText>>>;
}

export const defineChart = (def: ChartDef) => def;
