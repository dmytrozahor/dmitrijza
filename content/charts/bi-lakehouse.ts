import { defineDiagram } from '../../src/charts/diagram';

const sources = { en: 'Sources', uk: 'Джерела', de: 'Quellen' };
const reports = { en: 'BI, reports', uk: 'BI, звіти', de: 'BI, Berichte' };
const sourceInfo = {
  en: 'Operational systems: tickets, deployments, orders, incidents.',
  uk: 'Операційні системи: задачі, розгортання, замовлення, інциденти.',
  de: 'Operative Systeme: Tickets, Deployments, Aufträge, Störungen.',
};

export default defineDiagram({
  eyebrow: 'Diagram · lakehouse',
  title: 'A lakehouse removes the second copy, not the modeling work',
  i18n: {
    uk: { eyebrow: 'Схема · lakehouse', title: 'Lakehouse прибирає другу копію, але не роботу з моделювання' },
    de: { eyebrow: 'Diagramm · Lakehouse', title: 'Ein Lakehouse spart die zweite Kopie, nicht die Modellierung' },
  },
  nodes: {
    s1: { kind: 'source', title: sources, info: sourceInfo },
    lake: {
      title: { en: 'Data lake', uk: 'Озеро даних', de: 'Data Lake' },
      sub: { en: 'raw files', uk: 'сирі файли', de: 'Rohdateien' },
      info: {
        en: 'The first copy: raw files, which data science reads directly.',
        uk: 'Перша копія: сирі файли, які data science читає напряму.',
        de: 'Die erste Kopie: Rohdateien, die Data Science direkt liest.',
      },
    },
    warehouse: {
      title: { en: 'Warehouse', uk: 'Сховище', de: 'Warehouse' },
      sub: { en: 'ETL copy', uk: 'ETL-копія', de: 'ETL-Kopie' },
      info: {
        en: 'The second copy, loaded from the lake by an extra ETL step for BI. It always lags the lake.',
        uk: 'Друга копія, яку додатковий крок ETL завантажує з озера для BI. Вона завжди відстає від озера.',
        de: 'Die zweite Kopie, per zusätzlichem ETL-Schritt für BI aus dem Lake geladen. Sie hinkt dem Lake immer hinterher.',
      },
    },
    ds1: {
      kind: 'result',
      title: 'Data science',
      info: {
        en: 'Works on the raw files in the lake, so its numbers can differ from those in the reports.',
        uk: 'Працює із сирими файлами озера, тож її числа можуть відрізнятися від чисел у звітах.',
        de: 'Arbeitet mit den Rohdateien im Lake, ihre Zahlen können daher von denen in den Berichten abweichen.',
      },
    },
    bi1: {
      kind: 'result',
      title: reports,
      info: {
        en: 'Read from the warehouse, two steps away from the source.',
        uk: 'Читають зі сховища, за два кроки від джерела.',
        de: 'Lesen aus dem Warehouse, zwei Schritte von der Quelle entfernt.',
      },
    },
    copies: {
      kind: 'warn',
      title: { en: 'Two copies of the data', uk: 'Дві копії даних', de: 'Zwei Kopien der Daten' },
      sub: { en: 'extra ETL, extra cost, a lag', uk: 'зайвий ETL, витрати, затримка', de: 'mehr ETL, mehr Kosten, Verzug' },
      with: ['lake', 'warehouse'],
      info: {
        en: 'The pain a lakehouse targets: the same data is stored, paid for and kept in sync twice.',
        uk: 'Біль, на який націлений lakehouse: ті самі дані двічі зберігають, оплачують і синхронізують.',
        de: 'Das Problem, auf das ein Lakehouse zielt: Dieselben Daten werden doppelt gespeichert, bezahlt und abgeglichen.',
      },
    },
    s2: { kind: 'source', title: sources, info: sourceInfo },
    meta: {
      title: { en: 'Metadata layer', uk: 'Шар метаданих', de: 'Metadaten\u00ADschicht' },
      sub: { en: 'transactions, schema, versions', uk: 'транзакції, схема, версії', de: 'Trans\u00ADaktionen, Schema, Versionen' },
      info: {
        en: 'Gives plain files what made warehouses attractive: transactions, schema enforcement, indexing. Delta Lake, Apache Iceberg and Apache Hudi implement it.',
        uk: 'Дає звичайним файлам те, чим приваблювали сховища: транзакції, контроль схеми, індекси. Його реалізують Delta Lake, Apache Iceberg та Apache Hudi.',
        de: 'Gibt einfachen Dateien, was Warehouses attraktiv machte: Transaktionen, Schemaprüfung, Indizes. Umgesetzt von Delta Lake, Apache Iceberg und Apache Hudi.',
      },
    },
    files: {
      title: { en: 'Open files', uk: 'Відкриті файли', de: 'Offene Dateien' },
      sub: { en: 'e.g. Parquet in object storage', uk: 'напр. Parquet в об’єктному сховищі', de: 'z. B. Parquet im Objekt\u00ADspeicher' },
      info: {
        en: 'The only copy. An open format such as Parquet can be read by many tools, which reduces lock-in.',
        uk: 'Єдина копія. Відкритий формат, як-от Parquet, читає багато інструментів, а це зменшує прив’язку до постачальника.',
        de: 'Die einzige Kopie. Ein offenes Format wie Parquet können viele Werkzeuge lesen, das verringert den Lock-in.',
      },
    },
    bi2: {
      kind: 'result',
      title: reports,
      info: {
        en: 'Fast SQL straight on the lake’s own files, with no separate load.',
        uk: 'Швидкий SQL просто на файлах озера, без окремого завантаження.',
        de: 'Schnelles SQL direkt auf den Dateien des Lakes, ohne eigenes Laden.',
      },
    },
    ds2: {
      kind: 'result',
      title: 'Data science',
      info: {
        en: 'Reads the same files as the reports, so both start from the same data.',
        uk: 'Читає ті самі файли, що й звіти, тож обидві сторони виходять з однакових даних.',
        de: 'Liest dieselben Dateien wie die Berichte, beide gehen also von denselben Daten aus.',
      },
    },
    one: {
      kind: 'side',
      title: { en: 'One copy for both', uk: 'Одна копія для обох', de: 'Eine Kopie für beide' },
      sub: { en: 'still needs zones, modeling, governance', uk: 'зони, моделі й правила все одно потрібні', de: 'Zonen, Modelle und Regeln bleiben nötig' },
      with: ['meta', 'files', 'bi2', 'ds2'],
      info: {
        en: 'BI and data science share one copy. Without a curated zone it is still a swamp, only with transactions.',
        uk: 'BI і data science мають одну копію. Без курованої зони це все одно болото, тільки з транзакціями.',
        de: 'BI und Data Science teilen sich eine Kopie. Ohne kuratierte Zone bleibt es ein Sumpf, nur mit Transaktionen.',
      },
    },
  },
  groups: {
    twotier: { title: { en: 'Two-tier: lake + warehouse', uk: 'Дворівнева: озеро + сховище', de: 'Zweistufig: Lake + Warehouse' }, members: ['s1', 'lake', 'warehouse', 'ds1', 'bi1', 'copies'] },
    lakehouse: { title: 'Lakehouse', members: ['s2', 'meta', 'files', 'bi2', 'ds2', 'one'] },
  },
  edges: [
    ['s1', 'lake'], ['lake', 'warehouse'], ['lake', 'ds1'], ['warehouse', 'bi1'],
    ['s2', 'files'], ['files', 'meta', { plain: true }], ['meta', 'bi2'], ['files', 'ds2'],
  ],
  wide: {
    rows: ['s1 lake warehouse . meta bi2', '. ds1 bi1 s2 files ds2', 'copies copies copies one one one'],
    cols: [0.8, 0.95, 1.05, 0.8, 1.15, 0.95],
    gap: [16, 20],
  },
  narrow: {
    rows: [
      's1 s1 lake lake warehouse warehouse',
      '. . ds1 ds1 bi1 bi1',
      'copies copies copies copies copies copies',
      's2 s2 s2 . . .',
      'files files files meta meta meta',
      'ds2 ds2 ds2 bi2 bi2 bi2',
      'one one one one one one',
    ],
    gap: [14, 20],
  },
});
