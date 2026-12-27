import { c, defineChart, fmt } from '../../src/charts/define';
import { random } from './lib/random';

const { uniform, normal } = random(3);
const data = Array.from({ length: 70 }, () => {
  const hours = 1 + uniform() * 19;
  return { hours, score: 42 + 2.1 * hours + normal(0, 7) };
});

export default defineChart({
  eyebrow: 'Template · scatter and regression',
  title: 'Each extra hour goes with about two more points',
  subtitle: 'Test score against hours studied; least-squares line with its 95% confidence band',
  source: 'Simulated: score = 42 + 2.1 × hours + normal noise (sd 7), n = 70.',
  plot: ({ Plot }) => ({
    height: 360,
    x: { label: 'hours studied', domain: [0, 20] },
    y: { grid: true },
    marks: [
      Plot.linearRegressionY(data, { x: 'hours', y: 'score', stroke: c.accent, strokeWidth: 2, fillOpacity: 0.12, ci: 0.95 }),
      Plot.dot(data, { x: 'hours', y: 'score', r: 4, fill: c.faint, fillOpacity: 0.7, title: (d) => `${fmt(d.hours)} hours · ${fmt(d.score)} points` }),
    ],
  }),
});
