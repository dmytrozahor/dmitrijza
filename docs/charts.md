# Charts

Every chart, plot, map and diagram on the site goes through one system. The drawing is done by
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
| Buttons to choose one of | A control with `options`; `v` holds the position in the list |
| Text that follows the controls | `readout` |
| Tick labels on a log axis | Labels other than 1 to 5 × a power of ten come out blank; set them with `Plot.axisX(values, { text })` |
| Phone layout | `narrow` is true below 560 px: shorter labels, smaller left margin |
| Translation | `i18n: { uk: { title, subtitle, source } }`; `lang` for labels inside the plot; `{ en, uk, de }` for controls |
| Enlarge on click, dark mode, PNG for Telegram Instant View | Nothing to do |

## Diagrams

Boxes and arrows (architectures, flows, table schemas) use `defineDiagram` from `src/charts/diagram.ts`, in the same
folder and with the same Markdown line. Picking a box lights up everything that feeds it and everything it feeds, and
shows its `info` text. Start from `content/charts/bi-reporting.ts` (small) or `bi-delivery-lake.ts` (groups and stacks).

```ts
export default defineDiagram({
  title: 'Two tracks from the same curated data',
  nodes: {
    zone: { title: 'Consumption zone', sub: 'shared definitions', info: 'Both tracks start here.' },
    report: { kind: 'result', title: 'Reports', info: 'What managers read.' },
  },
  edges: [['zone', 'report']],
  wide: { rows: ['zone report'] }, // left to right in the article column
  narrow: { rows: ['zone', 'report'] }, // top to bottom on a phone
});
```

- `rows` works like CSS `grid-template-areas`: repeat a name to span, `.` is empty. `cells` puts several boxes in one
  cell. Both layouts are required, and every box must be in both.
- Text is 13 px or larger at real size, so a diagram that does not fit needs fewer columns or words, not smaller text.
  On a phone use at most two columns of boxes with text.
- Any text can be `{ en, uk, de }`. Mark where a long word may break with a soft hyphen, `\u00AD`; `\n` starts a new line.
- Text widths are estimated at build time. Check each language at 360 px and on desktop.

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
- A diagram is drawn twice at build time, wide and narrow, and CSS shows the one that fits; it never needs Plot.
  `src/scripts/diagram.ts` lights up the boxes.
- On an upright phone, enlarging shows the phone drawing across the whole screen; on its side, the wide one.
- `/charts/<name>.<lang>.png` is the same chart as a picture. Telegram's reader drops SVG and uses this one; that needs
  the "Charts" rule in `docs/telegram-instant-view.txt`.
