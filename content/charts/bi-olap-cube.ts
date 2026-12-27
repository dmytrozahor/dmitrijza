import { c, defineChart, tint, tr, type Text, type Values } from '../../src/charts/define';

// Made-up deployments: [service][team][month].
const services = ['api', 'web', 'batch'];
const teams = ['payments', 'search', 'mobile'];
const months: Text[] = [{ en: 'Jan', uk: 'січ', de: 'Jan' }, { en: 'Feb', uk: 'лют', de: 'Feb' }, { en: 'Mar', uk: 'бер', de: 'Mär' }];
const data = [
  [[12, 15, 18], [4, 6, 5], [9, 8, 11]],
  [[7, 9, 8], [10, 12, 14], [6, 5, 7]],
  [[3, 2, 4], [5, 4, 6], [1, 2, 2]],
];
const add = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
/** A month's deployments over its four weeks. */
const weeks = (n: number) => [0, 1, 2, 3].map((i) => Math.floor((n + 3 - i) / 4));

const ROLL_UP = 1;
const DRILL_DOWN = 2;
const SLICE = 3;
const DICE = 4;

/** The part of the cube an operation leaves: columns, teams, services from front to back. */
function view(v: Values, lang: string) {
  const front = [v.service, ...[0, 1, 2].filter((s) => s !== v.service)];
  const rows = v.op === DICE ? [0, 1] : [0, 1, 2];
  const depth = v.op === SLICE ? 1 : v.op === DICE ? 2 : 3;
  const week = { en: 'wk', uk: 'тиж', de: 'KW' }[lang as 'en'] ?? 'wk';
  const cols = v.op === ROLL_UP ? ['Q1'] : v.op === DRILL_DOWN ? [1, 2, 3, 4].map((w) => `${week} ${w}`) : months.map((m) => tr(m, lang));
  const cells = (s: number) =>
    rows.map((t) => {
      const byMonth = data[s][t];
      return v.op === ROLL_UP ? [add(byMonth)] : v.op === DRILL_DOWN ? weeks(byMonth[0]) : byMonth;
    });
  return { front, rows, depth, cols, cells };
}

const words = {
  team: { en: 'Team', uk: 'Команда', de: 'Team' },
  month: { en: 'Month', uk: 'Місяць', de: 'Monat' },
  service: { en: 'Service', uk: 'Сервіс', de: 'Service' },
  quarter: { en: 'Quarter', uk: 'Квартал', de: 'Quartal' },
  january: { en: 'Weeks of January', uk: 'Тижні січня', de: 'Wochen im Januar' },
};

const explain: Text[] = [
  {
    en: 'The whole cube: one number for every team, month and service. The front face shows SERVICE; the other services lie behind it.',
    uk: 'Увесь куб: одне число для кожної команди, місяця і сервісу. На передній грані SERVICE, інші сервіси лежать за ним.',
    de: 'Der ganze Cube: eine Zahl für jedes Team, jeden Monat und jeden Service. Vorne steht SERVICE, die anderen Services liegen dahinter.',
  },
  {
    en: 'Roll-up: the three months are added up to one quarter. Fewer, larger numbers. Teams could be rolled up to departments the same way.',
    uk: 'Згортання (roll-up): три місяці додано в один квартал. Чисел менше, вони більші. Так само команди можна згорнути до відділів.',
    de: 'Roll-up: Die drei Monate sind zu einem Quartal addiert. Weniger, größere Zahlen. Teams ließen sich genauso zu Abteilungen zusammenfassen.',
  },
  {
    en: 'Drill-down: January is opened into its weeks. More detail about a smaller piece; the weeks add up to the January column.',
    uk: 'Деталізація (drill-down): січень розкрито на тижні. Більше деталей про менший шматок; тижні в сумі дають стовпець січня.',
    de: 'Drill-down: Der Januar ist in seine Wochen aufgeklappt. Mehr Detail zu einem kleineren Stück; die Wochen ergeben zusammen die Januar-Spalte.',
  },
  {
    en: 'Slice: one value is fixed, service = SERVICE. What is left is a flat table of teams by months.',
    uk: 'Зріз (slice): одне значення зафіксовано, service = SERVICE. Лишається пласка таблиця команд за місяцями.',
    de: 'Slice: Ein Wert ist festgelegt, service = SERVICE. Übrig bleibt eine flache Tabelle aus Teams und Monaten.',
  },
  {
    en: 'Dice: a smaller cube, cut out by several conditions at once: 2 teams × 3 months × 2 services.',
    uk: 'Вибірка (dice): менший куб, вирізаний кількома умовами одразу: 2 команди × 3 місяці × 2 сервіси.',
    de: 'Dice: ein kleinerer Cube, durch mehrere Bedingungen zugleich herausgeschnitten: 2 Teams × 3 Monate × 2 Services.',
  },
];
const sum: Text = { en: 'Deployments on the front face: ', uk: 'Розгортань на передній грані: ', de: 'Deployments auf der Vorderseite: ' };

export default defineChart({
  eyebrow: 'Diagram · OLAP cube',
  title: 'Four operations turn one cube into the table you need',
  subtitle: 'Deployments by team, month and service. Pick an operation',
  source: 'The numbers are made up.',
  i18n: {
    uk: { eyebrow: 'Схема · OLAP-куб', title: 'Чотири операції перетворюють один куб на потрібну таблицю', subtitle: 'Розгортання за командою, місяцем і сервісом. Оберіть операцію', source: 'Числа вигадані.' },
    de: { eyebrow: 'Diagramm · OLAP-Cube', title: 'Vier Operationen machen aus einem Cube die Tabelle, die man braucht', subtitle: 'Deployments nach Team, Monat und Service. Wähle eine Operation', source: 'Die Zahlen sind erfunden.' },
  },
  controls: {
    op: {
      label: { en: 'Operation', uk: 'Операція', de: 'Operation' },
      options: [{ en: 'Whole cube', uk: 'Увесь куб', de: 'Ganzer Cube' }, 'Roll-up', 'Drill-down', 'Slice', 'Dice'],
      value: 0,
    },
    service: { label: { en: 'Service in front', uk: 'Сервіс спереду', de: 'Service vorne' }, options: services, value: 0 },
  },
  plot: ({ Plot, width, narrow, v, lang }) => {
    const { front, rows, depth, cols, cells } = view(v, lang);
    const size = narrow ? 50 : 76; // one cell of the whole cube
    const [dx, dy] = narrow ? [17, -15] : [30, -20]; // one step back
    const x0 = narrow ? 68 : (width - 3 * size - 3 * dx) / 2;
    const y0 = 14 - 3 * dy;
    const w = v.op === DRILL_DOWN ? (3 * size) / 4 : size;
    const quad = (kind: string, points: [number, number][]) => points.map(([x, y]) => ({ x, y, kind }));
    const flat = (x: number, y: number, k: number) => [
      [x, y], [x + w, y], [x + w + dx, y + dy], [x + dx, y + dy],
    ].map(([a, b]) => [a + k * dx, b + k * dy] as [number, number]);
    const steps = (n: number) => Array.from({ length: n }, (_, i) => i);
    const X = x0 + cols.length * w;
    const Y = y0 + rows.length * size;

    const sides = steps(depth).flatMap((k) => [
      ...cols.map((_, i) => quad(`t${k}-${i}`, flat(x0 + i * w, y0, k))),
      ...rows.map((_, r) => {
        const [x, y] = [X + k * dx, y0 + r * size + k * dy];
        return quad(`s${k}-${r}`, [[x, y], [x + dx, y + dy], [x + dx, y + dy + size], [x, y + size]]);
      }),
    ]);
    const table = cells(front[0]).flatMap((row, r) =>
      row.map((n, i) => ({ n, x: x0 + i * w, y: y0 + r * size, tip: `${services[front[0]]} · ${teams[rows[r]]} · ${cols[i]}: ${n}` })),
    );
    // The outline of the whole cube stays, so it is clear what was cut away.
    const [fx, fy, bx, by] = [x0 + 3 * size, y0 + 3 * size, 3 * dx, 3 * dy];
    const ghost = [
      [[x0, y0], [fx, y0], [fx, fy], [x0, fy], [x0, y0], [x0 + bx, y0 + by], [fx + bx, y0 + by], [fx + bx, fy + by], [fx, fy]],
      [[fx, y0], [fx + bx, y0 + by]],
    ].flatMap((line, i) => line.map(([x, y]) => ({ x, y, i })));
    const label = (x: number, y: number, text: string, o: object = {}) => Plot.text([{ x, y }], { x: 'x', y: 'y', text: () => text, fill: c.accent, fontWeight: 600, ...o });
    const across = tr(v.op === ROLL_UP ? words.quarter : v.op === DRILL_DOWN ? words.january : words.month, lang);

    return {
      height: fy + 54,
      margin: 0,
      x: { type: 'identity', axis: null },
      y: { type: 'identity', axis: null },
      marks: [
        Plot.line(ghost, { x: 'x', y: 'y', z: 'i', stroke: c.axis, strokeDasharray: '4 4' }),
        Plot.line(sides.flat(), { x: 'x', y: 'y', z: 'kind', curve: 'linear-closed', fill: (d: { kind: string }) => (d.kind[0] === 't' ? c.bg : tint(c.accent, 18)), stroke: 'var(--ch-dg-line)', strokeWidth: 1 }),
        Plot.rect(table, { x1: 'x', x2: (d) => d.x + w, y1: 'y', y2: (d) => d.y + size, fill: 'var(--ch-dg-box)', stroke: 'var(--ch-dg-line)', title: 'tip' }),
        Plot.text(table, { x: (d) => d.x + w / 2, y: (d) => d.y + size / 2, text: (d) => String(d.n), fill: c.text, fontSize: narrow ? 15 : 17, fontWeight: 600 }),
        Plot.text(rows, { x: () => x0 - 8, y: (_, r) => y0 + r * size + size / 2, text: (t: number) => teams[t], textAnchor: 'end', fill: c.text }),
        Plot.text(cols, { x: (_, i) => x0 + i * w + w / 2, y: () => Y + 16, text: (t: string) => t, fill: c.text }),
        Plot.text(steps(depth), { x: (k: number) => X + k * dx + dx / 2 + 6, y: (k: number) => Y + k * dy + dy / 2 + 12, text: (k: number) => services[front[k]], textAnchor: 'start', fill: c.muted }),
        label(x0 - 8, y0 - 12, tr(words.team, lang), { textAnchor: 'end' }),
        label(x0 + (cols.length * w) / 2, Y + 38, across),
        label(X + 12, Y + 38, tr(words.service, lang), { textAnchor: 'start' }),
      ],
    };
  },
  readout: (v, lang) => {
    const { front, cells } = view(v, lang);
    return [
      { text: tr(explain[v.op], lang).replace('SERVICE', services[front[0]]) },
      { text: `${tr(sum, lang)}${add(cells(front[0]).map(add))}`, color: c.accent },
    ];
  },
});
