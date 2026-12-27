import { c, defineChart, fmt } from '../../src/charts/define';

const data = [
  { study: 'Study A', effect: 0.12, lo: -0.1, hi: 0.34 },
  { study: 'Study B', effect: 0.31, lo: 0.08, hi: 0.54 },
  { study: 'Study C', effect: -0.05, lo: -0.38, hi: 0.28 },
  { study: 'Study D', effect: 0.22, lo: 0.09, hi: 0.35 },
  { study: 'All studies', effect: 0.19, lo: 0.09, hi: 0.29 },
];
const color = (d: (typeof data)[number]) => (d.study === 'All studies' ? c.accent : c.faint);

export default defineChart({
  eyebrow: 'Template · estimates with intervals',
  title: 'Two single studies are clear; together they point the same way',
  subtitle: 'Effect size with 95% interval. Left of the line: the treatment did worse',
  source: 'Invented numbers, for the layout only.',
  plot: ({ Plot }) => ({
    height: 230,
    marginLeft: 86,
    x: { grid: true, label: 'effect size', inset: 8, tickFormat: (x: number) => fmt(x) },
    y: { domain: data.map((d) => d.study) },
    marks: [
      Plot.ruleX([0], { stroke: c.text }),
      Plot.link(data, { x1: 'lo', x2: 'hi', y1: 'study', y2: 'study', stroke: color, strokeWidth: 2 }),
      Plot.dot(data, { x: 'effect', y: 'study', r: 5.5, fill: color, title: (d) => `${d.study} · ${fmt(d.effect, 2)} (${fmt(d.lo, 2)} to ${fmt(d.hi, 2)})` }),
    ],
  }),
});
