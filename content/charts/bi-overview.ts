import { defineDiagram } from '../../src/charts/diagram';

const cubes = { en: 'cubes: roll-up, drill-down, slice', uk: 'куби: згортання, деталі\u00ADзація, зріз', de: 'Cubes: Roll-up, Drill-down, Slice' };

export default defineDiagram({
  eyebrow: 'Diagram · system types',
  title: 'Each system type is a layer with its own job',
  i18n: {
    uk: { eyebrow: 'Схема · типи систем', title: 'Кожен тип системи — це шар із власною роботою' },
    de: { eyebrow: 'Diagramm · Systemtypen', title: 'Jeder Systemtyp ist eine Schicht mit eigener Aufgabe' },
  },
  nodes: {
    crm: {
      kind: 'source',
      title: 'CRM / ERP',
      info: {
        en: 'Runs sales, orders and money. Built for many small writes, not for questions across systems.',
        uk: 'Веде продажі, замовлення й гроші. Створена для багатьох дрібних записів, а не для питань одразу до кількох систем.',
        de: 'Verwaltet Vertrieb, Aufträge und Geld. Gebaut für viele kleine Schreibvorgänge, nicht für systemübergreifende Fragen.',
      },
    },
    tickets: {
      kind: 'source',
      title: { en: 'Ticket tracker', uk: 'Трекер задач', de: 'Ticket\u00ADsystem' },
      info: {
        en: 'Holds the plans: what was requested, by whom, and when it moved.',
        uk: 'Тут живуть плани: що замовили, хто і коли задача рухалася.',
        de: 'Hier liegen die Pläne: was angefragt wurde, von wem und wann es sich bewegt hat.',
      },
    },
    cicd: {
      kind: 'source',
      title: 'CI/CD',
      info: {
        en: 'Knows every build and deployment, but not why it was made or what it cost.',
        uk: 'Знає кожну збірку й розгортання, але не знає, навіщо вони були і скільки коштували.',
        de: 'Kennt jeden Build und jedes Deployment, aber nicht den Grund oder die Kosten.',
      },
    },
    apps: {
      kind: 'source',
      title: { en: 'Other apps', uk: 'Інші системи', de: 'Andere Apps' },
      info: {
        en: 'Anything else that runs the work, such as the on-call tool with its incidents.',
        uk: 'Усе інше, що веде роботу, наприклад інструмент чергувань з інцидентами.',
        de: 'Alles andere, was die Arbeit steuert, etwa das Bereitschafts-Tool mit seinen Störungen.',
      },
    },
    lake: {
      title: { en: 'Data lake', uk: 'Озеро даних', de: 'Data Lake' },
      sub: { en: 'raw, all formats, schema-on-read', uk: 'сирі дані, усі формати, schema-on-read', de: 'roh, alle Formate, Schema-on-Read' },
      info: {
        en: 'Keeps everything in its original format, cheaply. Structure is imposed only when someone reads it, so tomorrow’s question can still use yesterday’s data.',
        uk: 'Дешево зберігає все у вихідному форматі. Структура з’являється лише під час читання, тож завтрашнє питання можна поставити вчорашнім даним.',
        de: 'Speichert alles günstig im Originalformat. Struktur entsteht erst beim Lesen, daher lässt sich die Frage von morgen noch an die Daten von gestern stellen.',
      },
    },
    warehouse: {
      title: { en: 'Data ware\u00ADhouse', uk: 'Сховище даних', de: 'Data Ware\u00ADhouse' },
      sub: { en: 'integrated, cleaned, schema-on-write', uk: 'інтегровані, очищені, schema-on-write', de: 'integriert, bereinigt, Schema-on-Write' },
      info: {
        en: 'Cleans and conforms data before storing it, so “team” or “customer” means the same thing everywhere and history can be compared.',
        uk: 'Очищує й узгоджує дані до збереження, тож «команда» чи «клієнт» усюди означають те саме, а історію можна порівнювати.',
        de: 'Bereinigt und vereinheitlicht Daten vor dem Speichern. „Team“ oder „Kunde“ bedeutet dann überall dasselbe, und die Historie bleibt vergleichbar.',
      },
    },
    finance: {
      title: { en: 'Finance mart', uk: 'Вітрина фінансів', de: 'Finanz-Mart' },
      info: {
        en: 'A slice for one audience: only what finance asks about, in the words finance uses.',
        uk: 'Зріз для однієї аудиторії: лише те, про що питають фінансисти, і їхньою мовою.',
        de: 'Ein Ausschnitt für eine Zielgruppe: nur, wonach die Finanzabteilung fragt, in ihrer Sprache.',
      },
    },
    sales: {
      title: { en: 'Sales mart', uk: 'Вітрина продажів', de: 'Vertriebs-Mart' },
      info: {
        en: 'The same idea for sales. With shared dimensions, its numbers still join with the other marts.',
        uk: 'Та сама ідея для продажів. Завдяки спільним вимірам її числа поєднуються з іншими вітринами.',
        de: 'Dieselbe Idee für den Vertrieb. Mit gemeinsamen Dimensionen passen die Zahlen weiterhin zu den anderen Marts.',
      },
    },
    delivery: {
      title: { en: 'Delivery mart', uk: 'Вітрина доставки', de: 'Delivery-Mart' },
      info: {
        en: 'For engineering management: how fast and how safely software ships.',
        uk: 'Для керівництва розробки: як швидко й наскільки безпечно виходить софт.',
        de: 'Für das Engineering-Management: wie schnell und wie sicher Software ausgeliefert wird.',
      },
    },
    olap: {
      title: 'OLAP',
      sub: cubes,
      info: {
        en: 'A way of querying rather than a store: measures seen by team, month or service, fast enough to explore without writing SQL.',
        uk: 'Радше спосіб запитувати, ніж сховище: показники за командою, місяцем чи сервісом, досить швидко, щоб досліджувати без SQL.',
        de: 'Eher eine Art abzufragen als ein Speicher: Kennzahlen nach Team, Monat oder Service, schnell genug zum Erkunden ohne SQL.',
      },
    },
    reports: {
      kind: 'result',
      title: { en: 'Reports', uk: 'Звіти', de: 'Berichte' },
      sub: { en: 'standard + self-service ad-hoc', uk: 'стандартні + self-service ad-hoc', de: 'Standard + Self-Service ad hoc' },
      info: {
        en: 'What all the layers exist for: fixed scheduled reports, and answers managers find on their own.',
        uk: 'Те, заради чого існують усі шари: регулярні звіти й відповіді, які менеджери знаходять самі.',
        de: 'Wofür es alle Schichten gibt: feste, regelmäßige Berichte und Antworten, die Manager selbst finden.',
      },
    },
  },
  groups: {
    lakehouse: {
      title: { en: 'Lakehouse: two in one', uk: 'Lakehouse: два в одному', de: 'Lakehouse: zwei in einem' },
      members: ['lake', 'warehouse'],
      info: {
        en: 'Tries to merge the lake and the warehouse: one copy of the data in open files, with warehouse features such as transactions on top.',
        uk: 'Намагається об’єднати озеро і сховище: одна копія даних у відкритих файлах, а поверх неї можливості сховища, як-от транзакції.',
        de: 'Versucht, Lake und Warehouse zu vereinen: eine Kopie der Daten in offenen Dateien, darüber Warehouse-Funktionen wie Transaktionen.',
      },
    },
  },
  edges: [
    [['crm', 'tickets', 'cicd', 'apps'], 'lake'],
    ['lake', 'warehouse'],
    ['warehouse', ['finance', 'sales', 'delivery']],
    [['finance', 'sales', 'delivery'], 'olap'],
    ['olap', 'reports'],
  ],
  wide: {
    rows: ['src lake warehouse marts olap reports'],
    cells: { src: { nodes: ['crm', 'tickets', 'cicd', 'apps'] }, marts: { nodes: ['finance', 'sales', 'delivery'] } },
    cols: [0.95, 1.1, 1.12, 0.95, 0.9, 0.9],
    gap: [15, 20],
  },
  narrow: {
    rows: ['src', 'lake', 'warehouse', 'marts', 'olap', 'reports'],
    edges: [['src', 'lakehouse'], ['lake', 'warehouse'], ['warehouse', ['finance', 'sales', 'delivery']], [['finance', 'sales', 'delivery'], 'olap'], ['olap', 'reports']],
    cells: { src: { nodes: ['crm', 'tickets', 'cicd', 'apps'], across: 2 }, marts: { nodes: ['finance', 'sales', 'delivery'], across: 3 } },
  },
});
