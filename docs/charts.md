# Charts

Every chart, plot and map on the site goes through one system. The drawing is done by
[Observable Plot](https://observablehq.com/plot/); `src/charts/` adds the house look, light and dark mode,
tooltips, sliders and the static versions. Don't add another chart library, a hand-written SVG script or a
matplotlib picture for something Plot can draw.

## Add a chart

1. Copy the closest template, `content/charts/gallery-*.ts`, to `content/charts/<article>-<topic>.ts`.
   To see all templates, run `npm run dev` and open <http://localhost:4321/articles/chart-gallery/> (a draft).
2. Change the data and the words. Larger data goes in a JSON file in `content/charts/data/` that the chart imports.
3. Place it in the article, on its own line:

   ```markdown
   ![What the chart shows, with its main numbers](chart:<article>-<topic>)
   ```

The alt text is required. An optional caption goes in quotes after the name: `(chart:name "Caption")`.
A wrong name stops the build.

```ts
import { c, defineChart } from '../../src/charts/define';

export default defineChart({
  eyebrow: 'Chart 1 · Reserves',
  title: 'The fund has lost 60% of its cash', // the finding, not a label
  subtitle: 'Liquid assets, trillion roubles, nominal', // what is measured, unit, main caveat
  source: 'Source: Ministry of Finance [1].', // the article's reference numbers
  plot: ({ Plot, narrow }) => ({
    y: { grid: true },
    marks: [
      Plot.barY(data, { x: 'year', y: 'value', fill: c.context, title: (d) => `${d.year} · ${d.value}` }),
      Plot.ruleY([0], { stroke: c.axis }),
    ],
  }),
});
```

`plot` returns ordinary [Plot options](https://observablehq.com/plot/features/plots). Return a list of
`{ title, options }` for panels side by side (`widths: [2, 1]` sets their shares; phones stack them).

## What you get and how to use it

| Need | How |
|---|---|
| Tooltip (mouse, touch, keyboard) | Give the mark a `title`, e.g. `Russia · 2022 · −1.4` |
| Crosshair on long series | Plot's own `Plot.pointer` and `Plot.tip`, plus `live: true` |
| Sliders | `controls`; the values arrive in `v` |
| Click on the chart sets a slider | `pick: '<control name>'` |
| Text that follows the sliders | `readout` |
| Tick labels on a log axis | Labels other than 1 to 5 × a power of ten come out blank; set them with `Plot.axisX(values, { text })` |
| Phone layout | `narrow` is true below 560 px: shorter labels, smaller left margin |
| Translation | `i18n: { uk: { title, subtitle, source } }`; `lang` for labels inside the plot |
| Enlarge on click, dark mode, PNG for Telegram Instant View | Nothing to do |

## House style

- The title states the finding. Label lines and bars directly; no legends.
- Colors only from `c`: `accent` for the one thing the title is about, `context` for the rest, `amber` and `teal`
  for a comparison of two sides. `tint(color, percent)` makes ramps and bands. Fixed hex colors break dark mode.
- Grid lines in one direction, bars start at zero, uncertainty is shown when it is known.
- Say in `source` when numbers are simulated or your own calculation.

## How it works

- `src/lib/remark-charts.mjs` turns `chart:<name>` into a marker, and `src/middleware.ts` replaces the marker with
  the chart, drawn at build time. The chart is in the HTML, so it shows without JavaScript.
- `src/scripts/charts.ts` adds tooltips. It downloads Plot (about 130 KB compressed) only when a chart must be
  redrawn: it has sliders or `live`, or the screen is a phone's.
- `/charts/<name>.<lang>.png` is the same chart as a picture. Telegram's reader drops SVG and uses this one; that needs
  the "Charts" rule in `docs/telegram-instant-view.txt`.
