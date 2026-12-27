import { c, defineChart, sample, tint } from '../../src/charts/define';

const density = (x: number, mu: number, sd: number) => Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));
// Abramowitz & Stegun 7.1.26, absolute error below 1.5e-7.
const erf = (z: number) => {
  const t = 1 / (1 + 0.3275911 * Math.abs(z));
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-z * z);
  return z < 0 ? -y : y;
};
const above = (x: number, mu: number, sd: number) => 0.5 * (1 - erf((x - mu) / (sd * Math.SQRT2)));

export default defineChart({
  eyebrow: 'Template · function with sliders',
  title: 'The shaded area is the chance of landing above the cut',
  subtitle: 'Normal density with mean μ and standard deviation σ. Drag a slider or click the chart to move the cut',
  source: 'Computed from the formula; no data.',
  controls: {
    cut: { label: 'cut a', min: -5, max: 5, value: 1, format: (x) => x.toFixed(2) },
    mu: { label: 'μ, mean', min: -2, max: 2, value: 0, format: (x) => x.toFixed(2) },
    sd: { label: 'σ, standard deviation', min: 0.4, max: 2.5, value: 1, format: (x) => x.toFixed(2) },
  },
  pick: 'cut',
  plot: ({ Plot, v }) => {
    const curve = sample((x) => density(x, v.mu, v.sd), [-5, 5]);
    const tail = sample((x) => density(x, v.mu, v.sd), [v.cut, 5]);
    return {
      height: 300,
      x: { label: 'x', domain: [-5, 5] },
      y: { grid: true, domain: [0, 1] },
      marks: [
        Plot.areaY(tail, { x: 'x', y: 'y', fill: tint(c.accent, 30) }),
        Plot.lineY(curve, { x: 'x', y: 'y', stroke: c.accent, strokeWidth: 2 }),
        Plot.ruleY([0], { stroke: c.axis }),
        Plot.ruleX([v.cut], { stroke: c.text }),
      ],
    };
  },
  readout: (v) => [{ text: `P(X > ${v.cut.toFixed(2)}) = ${(100 * above(v.cut, v.mu, v.sd)).toFixed(1)}%`, color: c.accent }],
});
