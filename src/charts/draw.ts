// Draws a chart definition with Observable Plot in the house theme. Used at build time (with a small
// DOM) and in the browser (when a chart is redrawn), so both give the same picture.
import type * as PlotNS from '@observablehq/plot';
import { c, type ChartDef, type Control, type Panel, type Values } from './define';

/** Article column width; the static version is drawn at this width. */
export const STATIC_WIDTH = 700;
/** Below this, charts are redrawn for the phone instead of being scaled down. */
export const NARROW = 560;
const GAP = 28;

export const initialValues = (def: ChartDef): Values =>
  Object.fromEntries(Object.entries(def.controls ?? {}).map(([k, ctl]) => [k, ctl.value]));

// Sliders work in log10 units for log controls.
export const toSlider = (ctl: Control, x: number) => (ctl.scale === 'log' ? Math.log10(x) : x);
export const fromSlider = (ctl: Control, x: number) => (ctl.scale === 'log' ? 10 ** x : x);
export const showValue = (ctl: Control, x: number) =>
  ctl.format ? ctl.format(x) : x.toLocaleString('en-US', { maximumSignificantDigits: 3 });

type Scale = PlotNS.ScaleOptions & { grid?: unknown };

/** House defaults; whatever the chart sets wins. */
function house(o: PlotNS.PlotOptions, width: number, document?: Document): PlotNS.PlotOptions {
  const axis = (s?: Scale): Scale => ({ tickSize: 0, tickPadding: 8, label: null, labelArrow: 'none', labelAnchor: 'center', ...s }) as Scale;
  return {
    width,
    height: 340,
    marginLeft: 44,
    marginRight: 16,
    marginTop: 18,
    marginBottom: o.x && (o.x as Scale).label ? 48 : 32,
    ...o,
    x: axis(o.x as Scale),
    y: axis(o.y as Scale),
    fx: axis(o.fx as Scale),
    fy: axis(o.fy as Scale),
    style: { background: 'transparent', color: c.muted, fontSize: '13px', fontFamily: 'inherit', overflow: 'visible', ...(o.style as object) },
    ...(document ? { document } : {}),
  } as PlotNS.PlotOptions;
}

export interface Drawn {
  title?: string;
  svg: SVGSVGElement;
  /** Share of the row, in px; equals the full width when panels are stacked. */
  width: number;
  /** x value at a horizontal position in the SVG's own units. */
  invertX?: (px: number) => number | undefined;
}

export function draw(
  Plot: typeof PlotNS,
  def: ChartDef,
  { width, v, lang, document }: { width: number; v: Values; lang: string; document?: Document },
): Drawn[] {
  const narrow = width < NARROW;
  const base = { Plot, narrow, v, lang };
  const render = (options: PlotNS.PlotOptions, w: number, title?: string): Drawn => {
    const el = Plot.plot(house(options, w, document));
    const svg = (el.tagName.toLowerCase() === 'svg' ? el : el.querySelector('svg')) as unknown as SVGSVGElement;
    // Plot writes the `title` channel as <title>; the page's own tooltip reads data-tip instead.
    for (const t of [...svg.querySelectorAll('title')]) {
      t.parentElement?.setAttribute('data-tip', t.textContent ?? '');
      t.remove();
    }
    const x = el.scale('x');
    return { title, svg, width: w, invertX: x?.invert && ((px) => x.invert!(px) as number) };
  };

  const full = def.plot({ ...base, width });
  if (!Array.isArray(full)) return [render(full, width)];
  // Panels: ask again with each panel's own width.
  const n = full.length;
  const shares = def.widths ?? full.map(() => 1);
  const total = shares.reduce((a, b) => a + b, 0);
  return full.map((_, i) => {
    const w = narrow ? width : Math.floor(((width - GAP * (n - 1)) * shares[i]) / total);
    const p = (def.plot({ ...base, width: w }) as Panel[])[i];
    return render(p.options, w, p.title);
  });
}
