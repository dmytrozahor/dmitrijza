import { c, tr, type FrameText, type Text } from './define';

/**
 * Diagrams: boxes, frames and arrows, in the same frame as the charts. One file per diagram in
 * content/charts/<name>.ts, default-exporting defineDiagram({...}). Boxes are placed with a small grid,
 * like CSS grid-template-areas, once for the article column and once for phones; both are drawn at build
 * time and CSS shows the one that fits. How to write one: docs/charts.md.
 */

export type NodeKind = 'box' | 'source' | 'result' | 'side' | 'warn' | 'note';

export interface DiagramNode {
  title: Text;
  /** Smaller line(s) under the title. */
  sub?: Text;
  /** box (default), source: where data comes from, result: the end of the flow, side: applies to other
   *  boxes, warn: a risk, note: plain text without a box. */
  kind?: NodeKind;
  /** Shown under the diagram when the box is picked. Everything but a note needs it. */
  info?: Text;
  /** Boxes to light up with this one. Default: everything that feeds it and everything it feeds. */
  with?: string[];
}

export interface Group {
  title: Text;
  members: string[];
  info?: Text;
}

export interface EdgeStyle {
  dashed?: boolean;
  /** No arrow head: a link, not a flow. */
  plain?: boolean;
  /** A straight line between the nearest corners. */
  diagonal?: boolean;
  /** Leaves and enters on the right, past the boxes in between. */
  side?: boolean;
}
/** [from, to, style]; lists stand for every pair. A layout's own arrows may also name a group or a cell. */
export type Edge = [from: string | string[], to: string | string[], style?: EdgeStyle];

export interface Layout {
  /** One string per row, cells separated by spaces; repeat a name to span, "." is empty. */
  rows: string[];
  /** Cells that hold several boxes, and how many go side by side (default 1: a stack). */
  cells?: Record<string, { nodes: string[]; across?: number }>;
  /** Relative column widths. Equal when left out. */
  cols?: number[];
  /** Arrows to draw here instead of the diagram's own, e.g. from a whole group. */
  edges?: Edge[];
  gap?: [x: number, y: number];
}

export interface DiagramDef extends FrameText {
  nodes: Record<string, DiagramNode>;
  groups?: Record<string, Group>;
  edges: Edge[];
  wide: Layout;
  narrow: Layout;
  i18n?: Partial<Record<string, Partial<FrameText>>>;
}

export const defineDiagram = (def: DiagramDef) => def;
export const isDiagram = (def: object): def is DiagramDef => 'nodes' in def;

/** Drawing widths, in px: the article column and a phone's. */
const WIDE = 660;
const NARROW = 320;
const PAD = 9; // group frame to its boxes
const STACK = 8; // between boxes in one cell
/** Text sizes in px. The page shows them 1:1, and nothing may be under 13 (docs/charts.md). */
const TYPE = { group: 14.5, title: 14, sub: 13, line: 17 };
// Violet for the flow, set in global.css next to the chart palette.
const violet = { box: 'var(--ch-dg-box)', frame: 'var(--ch-dg-frame)', line: 'var(--ch-dg-line)', warn: 'var(--ch-dg-warn)' };

const list = (x: string | string[]) => (Array.isArray(x) ? x : [x]);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const round = (x: number) => Math.round(x * 10) / 10;
const sum = (xs: number[]) => xs.reduce((x, y) => x + y, 0);

// ---------- text ----------

// Width of Inter in em, by kind of letter. Text is set at build time, where nothing can measure it.
const em = (ch: string) => {
  if (/[iljI.,:;'’|!·]/.test(ch)) return 0.29;
  if (/[ftr()\s/\-–“”„і]/.test(ch)) return 0.38;
  if (/[mwMWшщжюмфШЩЖЮМФ@%—→+]/.test(ch)) return 0.87;
  return /\p{Lu}/u.test(ch) ? 0.7 : /[а-яіїєґ]/.test(ch) ? 0.61 : 0.57;
};
const textWidth = (s: string, size: number, bold: boolean) => sum([...s].map(em)) * size * (bold ? 1.04 : 1);
const plain = (s: string) => s.replaceAll('\u00AD', '');

/** Break text to a width. \n starts a new line; long words may break after a hyphen or at a soft one (\u00AD). */
function wrap(text: string, width: number, size: number, bold: boolean): string[] {
  const fits = (s: string) => textWidth(plain(s), size, bold) <= width;
  return text.split('\n').flatMap((paragraph) => {
    const lines = [''];
    for (const word of paragraph.split(' ')) {
      const last = lines[lines.length - 1];
      if (fits(last ? `${last} ${word}` : word)) {
        lines[lines.length - 1] = last ? `${last} ${word}` : word;
        continue;
      }
      if (last) lines.push('');
      for (const part of word.split(/(?<=[\u00AD-])/)) {
        const now = lines[lines.length - 1];
        if (now && !fits(now + part)) {
          lines[lines.length - 1] = now.replace(/\u00AD$/, '-');
          lines.push(part);
        } else lines[lines.length - 1] = now + part;
      }
    }
    return lines.map(plain);
  });
}

// ---------- layout ----------

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string[];
  sub: string[];
}
const right = (b: Box) => b.x + b.w;
const bottom = (b: Box) => b.y + b.h;

function place(def: DiagramDef, layout: Layout, width: number, lang: string) {
  const grid = layout.rows.map((r) => r.trim().split(/\s+/));
  const nCols = grid[0].length;
  const nRows = grid.length;
  const [gapX, gapY] = layout.gap ?? [20, 20];

  const areas = new Map<string, { c0: number; c1: number; r0: number; r1: number }>();
  grid.forEach((row, r) => {
    if (row.length !== nCols) throw new Error(`Diagram row "${layout.rows[r]}" needs ${nCols} cells`);
    row.forEach((name, i) => {
      if (name === '.') return;
      const a = areas.get(name) ?? { c0: i, c1: i, r0: r, r1: r };
      areas.set(name, { c0: Math.min(a.c0, i), c1: Math.max(a.c1, i), r0: a.r0, r1: r });
    });
  });
  const inside = (cell: string) => layout.cells?.[cell]?.nodes ?? [cell];
  const placed = [...areas.keys()].flatMap(inside);
  for (const id of placed) if (!def.nodes[id]) throw new Error(`Diagram layout names an unknown box "${id}"`);
  for (const id of Object.keys(def.nodes)) if (!placed.includes(id)) throw new Error(`Diagram box "${id}" is missing from a layout`);

  // Frames take extra room around the rows and columns they enclose.
  const zeros = (n: number): number[] => Array(n).fill(0);
  const extra = { left: zeros(nCols), right: zeros(nCols), top: zeros(nRows), bottom: zeros(nRows) };
  const frames = Object.entries(def.groups ?? {}).map(([id, g]) => {
    const cells = [...areas].filter(([cell]) => inside(cell).some((n) => g.members.includes(n))).map(([, a]) => a);
    const a = {
      c0: Math.min(...cells.map((x) => x.c0)),
      c1: Math.max(...cells.map((x) => x.c1)),
      r0: Math.min(...cells.map((x) => x.r0)),
      r1: Math.max(...cells.map((x) => x.r1)),
    };
    extra.left[a.c0] = extra.right[a.c1] = extra.bottom[a.r1] = PAD;
    return { id, a, title: [] as string[], text: tr(g.title, lang) };
  });

  const weights = layout.cols ?? Array<number>(nCols).fill(1);
  const free = width - 2 - gapX * (nCols - 1) - sum(extra.left) - sum(extra.right);
  const colW = weights.map((w) => (free * w) / sum(weights));
  const colX: number[] = [];
  let at = 1;
  colW.forEach((w, i) => {
    colX[i] = at + extra.left[i];
    at = colX[i] + w + extra.right[i] + gapX;
  });
  const across = (a: { c0: number; c1: number }) => colX[a.c1] + colW[a.c1] - colX[a.c0];

  for (const f of frames) {
    f.title = wrap(f.text, across(f.a), TYPE.group, true);
    extra.top[f.a.r0] = Math.max(extra.top[f.a.r0], 12 + f.title.length * TYPE.line);
  }

  const cells = [...areas].map(([cell, a]) => {
    const ids = inside(cell);
    const perLine = layout.cells?.[cell]?.across ?? 1;
    const w = (across(a) - STACK * (perLine - 1)) / perLine;
    const texts = ids.map((id) => {
      const n = def.nodes[id];
      const note = n.kind === 'note';
      return {
        title: wrap(tr(n.title, lang), w - (note ? 0 : 8), note ? TYPE.sub : TYPE.title, !note),
        sub: n.sub ? wrap(tr(n.sub, lang), w - 6, TYPE.sub, false) : [],
        pad: note ? 0 : 16,
      };
    });
    const lines = Math.ceil(ids.length / perLine);
    const h = Math.max(...texts.map((t) => (t.title.length + t.sub.length) * TYPE.line + t.pad));
    return { a, cell, ids, perLine, w, texts, lines, need: lines * h + STACK * (lines - 1) };
  });

  const rowH = zeros(nRows);
  for (const x of cells) if (x.a.r0 === x.a.r1) rowH[x.a.r0] = Math.max(rowH[x.a.r0], x.need);
  const height = (r0: number, r1: number) => {
    let h = rowH[r0];
    for (let i = r0 + 1; i <= r1; i++) h += extra.bottom[i - 1] + gapY + extra.top[i] + rowH[i];
    return h;
  };
  for (const x of cells) rowH[x.a.r1] += Math.max(0, x.need - height(x.a.r0, x.a.r1));
  const rowY: number[] = [];
  let y = 1;
  rowH.forEach((h, i) => {
    rowY[i] = y + extra.top[i];
    y = rowY[i] + h + extra.bottom[i] + gapY;
  });

  const boxes: Record<string, Box> = {};
  const outer: Record<string, Box> = {}; // frames and cells
  for (const { a, cell, ids, perLine, w, texts, lines } of cells) {
    outer[cell] = { x: colX[a.c0], y: rowY[a.r0], w: across(a), h: height(a.r0, a.r1), title: [], sub: [] };
    const h = (height(a.r0, a.r1) - STACK * (lines - 1)) / lines;
    ids.forEach((id, i) => {
      const line = Math.floor(i / perLine);
      const missing = perLine - Math.min(perLine, ids.length - line * perLine);
      const x = colX[a.c0] + ((i % perLine) + missing / 2) * (w + STACK); // a last line that is not full is centred
      boxes[id] = { x, y: rowY[a.r0] + line * (h + STACK), w, h, title: texts[i].title, sub: texts[i].sub };
    });
  }
  for (const { id, a, title } of frames) {
    const top = rowY[a.r0] - 12 - title.length * TYPE.line;
    outer[id] = { x: colX[a.c0] - PAD, y: top, w: across(a) + 2 * PAD, h: rowY[a.r1] + rowH[a.r1] + PAD - top, title, sub: [] };
  }
  return { boxes, outer, height: Math.ceil(y - gapY + 1), gapX, gapY };
}

// ---------- arrows ----------

type Point = [number, number];
type Side = [from: number, to: number];

function route(a: Box, b: Box, style: EdgeStyle, gapX: number, gapY: number): Point[] {
  const [ax, ay, bx, by] = [a.x + a.w / 2, a.y + a.h / 2, b.x + b.w / 2, b.y + b.h / 2];
  if (style.diagonal) {
    return [
      [bx > ax ? right(a) : a.x, by > ay ? bottom(a) : a.y],
      [bx > ax ? b.x : right(b), by > ay ? b.y : bottom(b)],
    ];
  }
  if (style.side) {
    const x = Math.max(right(a), right(b)) + gapX * 0.8;
    return [[right(a), ay], [x, ay], [x, by], [right(b), by]];
  }
  // From `start` to `end` along one direction; p and q are the two sides across it. Straight where the
  // sides overlap, otherwise with one step in the gap before the target.
  const run = (p: Side, start: number, q: Side, end: number, gap: number): Point[] => {
    const lo = Math.max(p[0], q[0]) + 6;
    const hi = Math.min(p[1], q[1]) - 6;
    const [pm, qm] = [(p[0] + p[1]) / 2, (q[0] + q[1]) / 2];
    if (hi >= lo) {
      const s = Math.min(hi, Math.max(lo, p[1] - p[0] < q[1] - q[0] ? pm : qm));
      return [[start, s], [end, s]];
    }
    return [[start, pm], [end - gap / 2, pm], [end - gap / 2, qm], [end, qm]];
  };
  const down = (ps: Point[]) => ps.map(([x, y]): Point => [y, x]);
  const [A, B]: [Side, Side] = [[a.x, right(a)], [b.x, right(b)]];
  const [U, V]: [Side, Side] = [[a.y, bottom(a)], [b.y, bottom(b)]];
  if (b.y >= bottom(a) - 1) return down(run(A, bottom(a), B, b.y, gapY));
  if (a.y >= bottom(b) - 1) return down(run(A, a.y, B, bottom(b), -gapY));
  return b.x > a.x ? run(U, right(a), V, b.x, gapX) : run(U, a.x, V, right(b), -gapX);
}

function arrow(points: Point[], style: EdgeStyle, from: string[], to: string[]) {
  const [[px, py], [x, y]] = points.slice(-2);
  const len = Math.hypot(x - px, y - py) || 1;
  const [ux, uy] = [(x - px) / len, (y - py) / len];
  const at = (back: number, side: number) => `${round(x - ux * back - uy * side)},${round(y - uy * back + ux * side)}`;
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${p.map(round).join()}`).join('');
  const color = violet.line;
  return [
    `<g class="dg-edge" data-from="${from.join(' ')}" data-to="${to.join(' ')}">`,
    `<path class="dg-line" d="${line}" fill="none" stroke="${color}" stroke-width="1.25"${style.dashed ? ' stroke-dasharray="5 4"' : ''}/>`,
    style.plain ? '' : `<path class="dg-head" d="M${at(0, 0)}L${at(7, 3.5)}L${at(7, -3.5)}Z" fill="${color}"/>`,
    `</g>`,
  ].join('');
}

// ---------- drawing ----------

const look: Record<NodeKind, { fill: string; stroke: string; title: string; sub: string; dash?: boolean }> = {
  box: { fill: violet.box, stroke: violet.line, title: c.text, sub: c.muted },
  source: { fill: c.bg, stroke: c.axis, title: c.text, sub: c.muted },
  result: { fill: c.accent, stroke: c.accent, title: c.bg, sub: c.bg },
  side: { fill: c.bg, stroke: violet.line, title: c.text, sub: c.muted, dash: true },
  warn: { fill: violet.warn, stroke: c.amber, title: c.text, sub: c.muted },
  note: { fill: 'none', stroke: 'none', title: c.faint, sub: c.faint },
};

/** The boxes to light up with each box or group: by default everything upstream and downstream. */
function paths(def: DiagramDef): Record<string, string[]> {
  const pairs = def.edges.flatMap(([a, b]) => list(a).flatMap((x) => list(b).map((y) => [x, y])));
  const walk = (id: string, from: 0 | 1, seen: Set<string>) => {
    seen.add(id);
    for (const p of pairs) if (p[from] === id && !seen.has(p[1 - from])) walk(p[1 - from], from, seen);
    return seen;
  };
  return Object.fromEntries([
    ...Object.entries(def.nodes).map(([id, n]) => [id, n.with ? [id, ...n.with] : [...new Set([...walk(id, 0, new Set()), ...walk(id, 1, new Set())])]]),
    ...Object.entries(def.groups ?? {}).map(([id, g]) => [id, g.members]),
  ]);
}

/** One layout as SVG. `name` is the diagram's file name; it links the boxes to their texts. */
export function drawDiagram(def: DiagramDef, lang: string, narrow: boolean, name: string): { svg: string; width: number; height: number } {
  const layout = narrow ? def.narrow : def.wide;
  const width = narrow ? NARROW : WIDE;
  const { boxes, outer, height, gapX, gapY } = place(def, layout, width, lang);
  const lit = paths(def);
  const button = (id: string, title: Text) =>
    `data-node="${id}" data-lit="${lit[id].join(' ')}" role="button" tabindex="-1" aria-pressed="false" aria-label="${esc(plain(tr(title, lang)))}" aria-describedby="${name}-${id}"`;
  const text = (lines: string[], x: number, y: number, attrs: string) =>
    lines.map((l, i) => `<text x="${round(x)}" y="${round(y + i * TYPE.line)}" ${attrs}>${esc(l)}</text>`).join('');
  const rect = (b: Box, fill: string, stroke: string, dash?: boolean) =>
    `<rect x="${round(b.x)}" y="${round(b.y)}" width="${round(b.w)}" height="${round(b.h)}" rx="6" fill="${fill}" stroke="${stroke}"${dash ? ' stroke-dasharray="5 4"' : ''}/>`;

  const out: string[] = [];
  for (const [id, g] of Object.entries(def.groups ?? {})) {
    const f = outer[id];
    const body = rect(f, violet.frame, violet.line, true) + text(f.title, f.x + PAD, f.y + 18, `font-size="${TYPE.group}" font-weight="600" fill="${c.accent}"`);
    out.push(`<g class="dg-group"${g.info ? ` ${button(id, g.title)}` : ''}>${body}</g>`);
  }
  const members = (id: string) => def.groups?.[id]?.members ?? layout.cells?.[id]?.nodes ?? [id];
  for (const [a, b, style = {}] of layout.edges ?? def.edges)
    for (const from of list(a))
      for (const to of list(b)) {
        const [A, B] = [boxes[from] ?? outer[from], boxes[to] ?? outer[to]];
        if (!A || !B) throw new Error(`Diagram arrow ${from} → ${to} names an unknown box`);
        out.push(arrow(route(A, B, style, gapX, gapY), style, members(from), members(to)));
      }
  for (const [id, n] of Object.entries(def.nodes)) {
    const b = boxes[id];
    const note = n.kind === 'note';
    if (!n.info && !note) throw new Error(`Diagram box "${id}" needs an info text`);
    const s = look[n.kind ?? 'box'];
    const mid = b.x + b.w / 2;
    const y = b.y + b.h / 2 - ((b.title.length + b.sub.length - 1) * TYPE.line) / 2 + 4.5;
    const body =
      (note ? '' : rect(b, s.fill, s.stroke, s.dash)) +
      text(b.title, mid, y, `text-anchor="middle" font-size="${note || (n.kind === 'source' && !narrow) ? TYPE.sub : TYPE.title}"${note ? '' : ` font-weight="${n.kind === 'source' ? 500 : 600}"`} fill="${s.title}"`) +
      text(b.sub, mid, y + b.title.length * TYPE.line, `text-anchor="middle" font-size="${TYPE.sub}" fill="${s.sub}"`);
    out.push(n.info ? `<g class="dg-node" ${button(id, n.title)}>${body}</g>` : `<g>${body}</g>`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="${narrow ? 'dg-narrow' : 'dg-wide'}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">${out.join('')}</svg>`;
  return { svg, width, height };
}

const hint: Text = {
  en: 'Pick a box to see what it does.',
  uk: 'Оберіть блок, щоб побачити, що він робить.',
  de: 'Wähle einen Kasten und lies, was er tut.',
};

/** The texts under a diagram. All are in the page, stacked, so picking a box never moves the article. */
export function diagramInfo(def: DiagramDef, lang: string, name: string) {
  const entries = [...Object.entries(def.nodes), ...Object.entries(def.groups ?? {})].filter(([, n]) => n.info);
  return [
    `<div class="dg-info" data-pagefind-ignore><p class="show" data-info="">${esc(tr(hint, lang))}</p>`,
    ...entries.map(([id, n]) => `<p data-info="${id}" id="${name}-${id}"><b>${esc(plain(tr(n.title, lang)))}.</b> ${esc(tr(n.info!, lang))}</p>`),
    `</div>`,
  ].join('');
}
