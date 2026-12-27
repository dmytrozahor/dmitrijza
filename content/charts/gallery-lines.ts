import { c, defineChart, fmt } from '../../src/charts/define';
import { random } from './lib/random';

const { normal } = random(21);
const data = ['Amber', 'Teal'].flatMap((name, s) => {
  let y = 100;
  return Array.from({ length: 240 }, (_, i) => ({ name, date: new Date(Date.UTC(2024, 0, 1 + i * 3)), y: (y += normal(s ? 0.02 : 0.16, 1.1)) }));
});
const last = data.filter((_, i) => i % 240 === 239);
const color = (d: (typeof data)[number]) => (d.name === 'Amber' ? c.amber : c.teal);

export default defineChart({
  eyebrow: 'Template · long time series',
  title: 'Many points: a crosshair reads the nearest one',
  subtitle: 'Two index series, first day = 100',
  source: 'Simulated random walks.',
  live: true,
  plot: ({ Plot }) => ({
    height: 320,
    marginRight: 56,
    x: { type: 'utc' },
    y: { grid: true },
    marks: [
      Plot.lineY(data, { x: 'date', y: 'y', z: 'name', stroke: color, strokeWidth: 1.8 }),
      Plot.text(last, { x: 'date', y: 'y', text: 'name', dx: 8, textAnchor: 'start', fill: color, fontWeight: 600 }),
      Plot.ruleX(data, Plot.pointerX({ x: 'date', stroke: c.axis })),
      Plot.dot(data, Plot.pointer({ x: 'date', y: 'y', r: 4, fill: color })),
      Plot.tip(data, Plot.pointer({ x: 'date', y: 'y', stroke: c.axis, fill: c.text, title: (d) => `${d.name} · ${d.date.toISOString().slice(0, 10)} · ${fmt(d.y)}` })),
    ],
  }),
});
