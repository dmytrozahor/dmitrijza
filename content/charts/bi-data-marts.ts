import { defineDiagram, type DiagramNode } from '../../src/charts/diagram';

const source: DiagramNode = {
  kind: 'source',
  title: { en: 'Source', uk: 'Джерело', de: 'Quelle' },
  info: {
    en: 'An operational system, such as the CRM or the ticket tracker.',
    uk: 'Операційна система, наприклад CRM чи трекер задач.',
    de: 'Ein operatives System, etwa das CRM oder das Ticketsystem.',
  },
};
const mart = (en: string, uk: string, de: string): DiagramNode => ({ title: { en: 'Mart', uk: 'Вітрина', de: 'Mart' }, info: { en, uk, de } });
const derived = mart(
  'Derived from the warehouse, so it inherits the shared definitions. It has to wait until the warehouse holds the data.',
  'Похідна від сховища, тож успадковує спільні визначення. Мусить чекати, доки дані з’являться у сховищі.',
  'Aus dem Warehouse abgeleitet, erbt also die gemeinsamen Definitionen. Muss warten, bis die Daten im Warehouse sind.',
);
const bus = mart(
  'Built on its own, one at a time. It uses the shared dimensions, so its “team” joins cleanly with “team” in the other marts.',
  'Будується окремо, одна за одною. Має спільні виміри, тож її «команда» збігається з «командою» в інших вітринах.',
  'Einzeln gebaut, einer nach dem anderen. Nutzt die gemeinsamen Dimensionen, daher passt sein „Team“ zum „Team“ der anderen Marts.',
);
const alone = mart(
  'Built straight from its source with its own definitions. Nothing guarantees that it agrees with the mart next to it.',
  'Побудована просто з джерела, з власними визначеннями. Ніщо не гарантує, що вона збігається із сусідньою.',
  'Direkt aus der Quelle gebaut, mit eigenen Definitionen. Nichts garantiert, dass er zum Nachbar-Mart passt.',
);
const note = (en: string, uk: string, de: string): DiagramNode => ({ kind: 'note', title: { en, uk, de } });

export default defineDiagram({
  eyebrow: 'Diagram · data marts',
  title: 'Three ways to build data marts, and only two give everyone the same numbers',
  i18n: {
    uk: { eyebrow: 'Схема · вітрини даних', title: 'Три способи будувати вітрини, і лише два дають усім однакові числа' },
    de: { eyebrow: 'Diagramm · Data Marts', title: 'Drei Wege zu Data Marts, und nur zwei liefern allen dieselben Zahlen' },
  },
  nodes: {
    a1: source, a2: source, a3: source,
    warehouse: {
      title: { en: 'Enterprise warehouse', uk: 'Корпоративне сховище', de: 'Enterprise Warehouse' },
      info: {
        en: 'Inmon’s approach: integrate everything once in the middle, then cut the marts out of it. Consistent, but the slowest to start.',
        uk: 'Підхід Інмона: один раз інтегрувати все в центрі, а потім вирізати з нього вітрини. Узгоджено, але старт найповільніший.',
        de: 'Inmons Ansatz: alles einmal in der Mitte integrieren, dann die Marts daraus schneiden. Konsistent, aber der langsamste Start.',
      },
    },
    am1: derived, am2: derived, am3: derived,
    an: note('Marts derived from one integrated core', 'Вітрини з одного інтегрованого ядра', 'Marts aus einem integrierten Kern'),
    b1: source, b2: source, b3: source,
    bm1: bus, bm2: bus, bm3: bus,
    conformed: {
      kind: 'side',
      title: { en: 'Conformed dimensions', uk: 'Узгоджені виміри', de: 'Konforme Dimensionen' },
      sub: { en: 'date, team, service', uk: 'дата, команда, сервіс', de: 'Datum, Team, Service' },
      info: {
        en: 'Kimball’s approach: the marts together are the warehouse, held together by dimension tables that all of them share.',
        uk: 'Підхід Кімбола: усі вітрини разом і є сховищем, а тримають їх спільні для всіх таблиці вимірів.',
        de: 'Kimballs Ansatz: Die Marts zusammen sind das Warehouse, verbunden durch Dimensionstabellen, die sich alle teilen.',
      },
    },
    bn: note('Marts are the warehouse, joined by shared keys', 'Вітрини і є сховищем, їх з’єднують спільні ключі', 'Die Marts sind das Warehouse, verbunden über Schlüssel'),
    c1: source, c2: source,
    cm1: alone, cm2: alone,
    risk: {
      kind: 'warn',
      title: { en: 'Two definitions of “team”', uk: 'Два визначення «команди»', de: 'Zwei Definitionen von „Team“' },
      sub: { en: 'two different numbers', uk: 'два різні числа', de: 'zwei verschiedene Zahlen' },
      with: ['c1', 'c2', 'cm1', 'cm2'],
      info: {
        en: 'The risk of independent marts: two managers bring two different numbers to the same meeting, which is the problem the warehouse was meant to fix.',
        uk: 'Ризик незалежних вітрин: двоє менеджерів приносять на одну нараду два різні числа. Саме цю проблему мало розв’язати сховище.',
        de: 'Das Risiko unabhängiger Marts: Zwei Manager bringen zwei verschiedene Zahlen in dieselbe Besprechung. Genau das sollte das Warehouse beheben.',
      },
    },
    cn: note('Quick to build, hard to reconcile', 'Швидко збудувати, важко узгодити', 'Schnell gebaut, schwer abzugleichen'),
  },
  groups: {
    topdown: { title: { en: 'Top-down (Inmon)', uk: 'Згори вниз (Інмон)', de: 'Top-down (Inmon)' }, members: ['a1', 'a2', 'a3', 'warehouse', 'am1', 'am2', 'am3', 'an'] },
    busarch: { title: { en: 'Bus (Kimball)', uk: 'Шинна (Кімбол)', de: 'Bus (Kimball)' }, members: ['b1', 'b2', 'b3', 'bm1', 'bm2', 'bm3', 'conformed', 'bn'] },
    independent: { title: { en: 'Independent marts', uk: 'Незалежні вітрини', de: 'Unabhängige Marts' }, members: ['c1', 'c2', 'cm1', 'cm2', 'risk', 'cn'] },
  },
  edges: [
    [['a1', 'a2', 'a3'], 'warehouse'],
    ['warehouse', ['am1', 'am2', 'am3']],
    ['b1', 'bm1'], ['b2', 'bm2'], ['b3', 'bm3'],
    [['bm1', 'bm2', 'bm3'], 'conformed', { dashed: true, plain: true }],
    ['c1', 'cm1'], ['c2', 'cm2'],
  ],
  wide: {
    rows: [
      'a1 a1 a2 a2 a3 a3 b1 b1 b2 b2 b3 b3 c1 c1 c1 c2 c2 c2',
      'warehouse warehouse warehouse warehouse warehouse warehouse bm1 bm1 bm2 bm2 bm3 bm3 cm1 cm1 cm1 cm2 cm2 cm2',
      'am1 am1 am2 am2 am3 am3 conformed conformed conformed conformed conformed conformed risk risk risk risk risk risk',
      'an an an an an an bn bn bn bn bn bn cn cn cn cn cn cn',
    ],
    cols: [...Array(12).fill(1.12), ...Array(6).fill(0.76)],
    gap: [6, 24],
  },
  narrow: {
    rows: [
      'a1 a1 a2 a2 a3 a3', 'warehouse warehouse warehouse warehouse warehouse warehouse', 'am1 am1 am2 am2 am3 am3', 'an an an an an an',
      'b1 b1 b2 b2 b3 b3', 'bm1 bm1 bm2 bm2 bm3 bm3', 'conformed conformed conformed conformed conformed conformed', 'bn bn bn bn bn bn',
      'c1 c1 c1 c2 c2 c2', 'cm1 cm1 cm1 cm2 cm2 cm2', 'risk risk risk risk risk risk', 'cn cn cn cn cn cn',
    ],
    gap: [10, 18],
  },
});
