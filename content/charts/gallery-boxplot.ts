import { c, defineChart, fmt } from '../../src/charts/define';
import { random } from './lib/random';

const { normal } = random(11);
const groups = { Control: [50, 9], 'Variant A': [53, 9], 'Variant B': [62, 13] } as const;
const data = Object.entries(groups).flatMap(([group, [m, sd]]) => Array.from({ length: 120 }, () => ({ group, value: normal(m, sd) })));

const quantile = (xs: number[], q: number) => {
  const s = [...xs].sort((a, b) => a - b);
  const i = (s.length - 1) * q;
  return s[Math.floor(i)] + (s[Math.ceil(i)] - s[Math.floor(i)]) * (i % 1);
};
const summary = Object.keys(groups).map((group) => {
  const xs = data.filter((d) => d.group === group).map((d) => d.value);
  const [q1, q2, q3] = [0.25, 0.5, 0.75].map((q) => quantile(xs, q));
  return { group, q1, q2, q3 };
});

export default defineChart({
  eyebrow: 'Template · box plot',
  title: 'Variant B scores higher, and varies more',
  subtitle: 'Score by group. Box: middle half; line: median; whiskers: up to 1.5 × the box; dots: outliers',
  source: 'Simulated: 120 normal draws per group.',
  plot: ({ Plot, narrow }) => ({
    height: 230,
    marginLeft: narrow ? 74 : 84,
    x: { grid: true, label: 'score', inset: 12 },
    y: { domain: Object.keys(groups) },
    marks: [
      Plot.boxX(data, { x: 'value', y: 'group', fill: (d) => (d.group === 'Variant B' ? c.accent : c.context), fillOpacity: 0.35, stroke: c.muted, r: 2.5 }),
      // An invisible bar over each box carries the numbers for the tooltip.
      Plot.barX(summary, { x1: 'q1', x2: 'q3', y: 'group', fill: c.bg, fillOpacity: 0, title: (d) => `${d.group} · median ${fmt(d.q2)} · middle half ${fmt(d.q1)} to ${fmt(d.q3)}` }),
    ],
  }),
});
