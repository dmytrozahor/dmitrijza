# Charts

Charts are written as [Vega-Lite](https://vega.github.io/vega-lite/docs/) specs and rendered at build time. The
page gets SVG that follows the light/dark theme, with a tooltip on every mark (hover, tap, or Tab and the arrow
keys), a separate rendering for phones, and a PNG for Telegram Instant View and readers without JavaScript.
No chart library is sent to the reader.

## In an article

A `vega-lite` code block. `description` is the alt text and is required; `caption` is optional.

````md
```vega-lite caption="Throughput by client, higher is better."
{
  "description": "Bar chart: client A 12, client B 30, client C 21 thousand requests per second.",
  "data": { "values": [
    { "Client": "A", "rps": 12 }, { "Client": "B", "rps": 30 }, { "Client": "C", "rps": 21 }
  ] },
  "mark": "bar",
  "encoding": {
    "y": { "field": "Client", "type": "nominal", "title": null, "sort": "-x" },
    "x": { "field": "rps", "type": "quantitative", "title": "Thousand requests per second" }
  }
}
```
````

Or a file, handy for large data and for translations that share a chart:

```md
![What the chart shows, in words](./charts/latency.vl.json "Caption")
```

Data can sit in a CSV, TSV or JSON file: `"data": { "url": "latency.csv" }`, relative to the spec. Web addresses
are refused, so that a build never depends on another server.

## Which spec for which chart

| Chart | Spec |
|---|---|
| Bars | `"mark": "bar"`; long names on `y` |
| Grouped / stacked bars | add `"color"`, and `"xOffset"` for groups |
| Line, several series | `"mark": "line"`, `"color"` for the series |
| Scatter | `"mark": "point"` |
| Regression / smoothing | a layer with `"transform": [{ "regression": "y", "on": "x" }]` or `"loess"` |
| Histogram | `"mark": "bar"`, `"x": { "bin": true, … }`, `"y": { "aggregate": "count" }` |
| Density | `"transform": [{ "density": "v" }]`, `"mark": "area"` |
| Box plot | `"mark": "boxplot"` on the raw values |
| Mean with error bars | layers: `"mark": { "type": "errorbar", "extent": "ci" }` and a point with `"aggregate": "mean"` |
| Heatmap | `"mark": "rect"`, quantitative `"color"` |
| Function plot | `"data": { "sequence": … }` with a `"calculate"` transform |
| Small multiples | `"facet"`; set the width of one panel, e.g. `"width": 200` |

## Good to know

- Colours, fonts and spacing come from the site: `--ch-*` in `src/styles/global.css`. Leave them out of specs.
  Series take `s1`–`s5` in order, checked for colour-blind readers; with more than five series, use small multiples.
- Do not set `width`, except in small multiples; those have one size for all screens.
- Tooltips use the axis titles, so write them for people. With `"title": null` the field name is used.
  For full control, set the `"description"` channel in `encoding`.
- A chart that cannot be rendered stops the build and names the article.
- Hand-made SVG charts still work: `images/name.svg` next to `images/name.png` (`src/lib/rehype-charts.mjs`).
