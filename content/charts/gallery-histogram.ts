import { c, defineChart, fmt } from '../../src/charts/define';
import { random } from './lib/random';

const { normal } = random(7);
const times = Array.from({ length: 500 }, () => Math.exp(normal(3, 0.45)));
const mean = times.reduce((a, b) => a + b, 0) / times.length;
const median = [...times].sort((a, b) => a - b).slice(249, 251).reduce((a, b) => a + b, 0) / 2;

export default defineChart({
  eyebrow: 'Template · histogram',
  title: 'A few slow requests pull the mean above the median',
  subtitle: 'Number of requests by response time, ms',
  source: 'Simulated: 500 log-normal draws.',
  controls: { bins: { label: 'Number of bins', min: 5, max: 60, step: 1, value: 24 } },
  plot: ({ Plot, v }) => ({
    height: 320,
    x: { label: 'response time, ms' },
    y: { grid: true },
    marks: [
      Plot.rectY(times, {
        ...Plot.binX(
          { y: 'count', title: (bin: number[], { x1, x2 }: { x1: number; x2: number }) => `${fmt(x1)} to ${fmt(x2)} ms · ${bin.length} requests` },
          { x: (d: number) => d, thresholds: v.bins },
        ),
        fill: c.context,
        inset: 0.5,
      }),
      Plot.ruleY([0], { stroke: c.axis }),
      Plot.ruleX([median], { stroke: c.text, strokeWidth: 1.5 }),
      Plot.ruleX([mean], { stroke: c.accent, strokeWidth: 1.5 }),
      Plot.text([median], { x: (d) => d, frameAnchor: 'top', dy: -14, dx: -4, textAnchor: 'end', text: () => `median ${fmt(median)}`, fill: c.text }),
      Plot.text([mean], { x: (d) => d, frameAnchor: 'top', dy: -14, dx: 4, textAnchor: 'start', text: () => `mean ${fmt(mean)}`, fill: c.accent, fontWeight: 600 }),
    ],
  }),
});
