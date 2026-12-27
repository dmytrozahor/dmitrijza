import { c, defineChart, tint } from '../../src/charts/define';
import { random } from './lib/random';

const { normal } = random(5);
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const data = days.flatMap((day, d) =>
  Array.from({ length: 24 }, (_, hour) => ({
    day,
    hour,
    n: Math.max(0, Math.round((d > 4 ? 25 : 70) * Math.exp(-(((hour - 14) / 5) ** 2)) + normal(4, 4))),
  })),
);

export default defineChart({
  eyebrow: 'Template · heat map',
  title: 'Weekday afternoons are the busy time',
  subtitle: 'Requests per minute by weekday and hour (UTC); stronger color is more',
  source: 'Simulated.',
  plot: ({ Plot, narrow }) => ({
    height: 240,
    padding: 0.06,
    x: { ticks: narrow ? [0, 6, 12, 18] : [0, 3, 6, 9, 12, 15, 18, 21], label: 'hour of day' },
    y: { domain: days },
    color: { type: 'threshold', domain: [15, 30, 45, 60], range: [10, 30, 52, 76, 100].map((p) => tint(c.accent, p)) },
    marks: [Plot.cell(data, { x: 'hour', y: 'day', fill: 'n', rx: 2, title: (d) => `${d.day}, ${d.hour}:00 · ${d.n} per minute` })],
  }),
});
