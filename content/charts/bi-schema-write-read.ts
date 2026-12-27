import { defineDiagram, type DiagramNode } from '../../src/charts/diagram';

const source = (en: string, uk: string, de: string): DiagramNode => ({ kind: 'source', title: { en: 'Sources', uk: 'Джерела', de: 'Quellen' }, info: { en, uk, de } });
const query = { en: 'Query', uk: 'Запит', de: 'Abfrage' };

export default defineDiagram({
  eyebrow: 'Diagram · schema',
  title: 'The same work, paid for at a different time',
  i18n: {
    uk: { eyebrow: 'Схема · schema-on-write і schema-on-read', title: 'Та сама робота, оплачена в різний час' },
    de: { eyebrow: 'Diagramm · Schema', title: 'Dieselbe Arbeit, zu einem anderen Zeitpunkt bezahlt' },
  },
  nodes: {
    ws: source(
      'Every new source must be mapped onto the agreed model before anyone can use it.',
      'Кожне нове джерело треба спершу зіставити з узгодженою моделлю, і лише тоді ним можна користуватися.',
      'Jede neue Quelle muss erst auf das vereinbarte Modell abgebildet werden, bevor jemand sie nutzen kann.',
    ),
    model: {
      title: { en: 'Model + clean', uk: 'Модель + чистка', de: 'Model\u00ADlieren + bereinigen' },
      sub: '(ETL)',
      info: {
        en: 'The effort goes here, before storage. Whatever this step drops is gone.',
        uk: 'Зусилля йдуть сюди, ще до збереження. Що відкинуто на цьому кроці, те втрачено.',
        de: 'Der Aufwand entsteht hier, vor dem Speichern. Was dieser Schritt verwirft, ist weg.',
      },
    },
    store: {
      title: { en: 'Store', uk: 'Зберегти', de: 'Speichern' },
      sub: { en: 'fixed schema', uk: 'фіксована схема', de: 'festes Schema' },
      info: {
        en: 'The structure is known in advance, so everyone reads the same definitions. A new question may need a change to the model.',
        uk: 'Структура відома наперед, тож усі читають ті самі визначення. Нове питання може вимагати зміни моделі.',
        de: 'Die Struktur steht vorab fest, alle lesen dieselben Definitionen. Eine neue Frage kann eine Modelländerung erfordern.',
      },
    },
    wq: {
      kind: 'result',
      title: query,
      sub: { en: 'fast, consistent', uk: 'швидко, узгоджено', de: 'schnell, konsistent' },
      info: {
        en: 'Fast and predictable, because the work was already done.',
        uk: 'Швидко й передбачувано, бо роботу вже зроблено.',
        de: 'Schnell und vorhersehbar, weil die Arbeit schon getan ist.',
      },
    },
    wn: { kind: 'note', title: { en: 'Cost paid up front', uk: 'Ціна сплачена наперед', de: 'Kosten fallen vorab an' } },
    rs: source(
      'Anything can land: logs, JSON from APIs, files. Nothing has to be modeled first.',
      'Приймається будь-що: логи, JSON з API, файли. Нічого не треба моделювати наперед.',
      'Alles darf landen: Logs, JSON aus APIs, Dateien. Vorher muss nichts modelliert werden.',
    ),
    raw: {
      title: { en: 'Store raw', uk: 'Зберегти сирі', de: 'Roh speichern' },
      sub: { en: 'cheap, fast', uk: 'дешево, швидко', de: 'günstig, schnell' },
      info: {
        en: 'Everything is kept as it came, so nothing is lost. Without metadata and owners, this is where a lake turns into a swamp.',
        uk: 'Усе зберігається таким, як надійшло, тож нічого не втрачено. Без метаданих і відповідальних саме тут озеро стає болотом.',
        de: 'Alles bleibt, wie es kam, nichts geht verloren. Ohne Metadaten und Verantwortliche wird der Lake genau hier zum Sumpf.',
      },
    },
    interpret: {
      title: { en: 'Interpret', uk: 'Тлумачити', de: 'Interpre\u00ADtieren' },
      sub: { en: 'at query time', uk: 'під час запиту', de: 'bei der Abfrage' },
      info: {
        en: 'The effort goes here, at every read: each query decides what the raw fields mean.',
        uk: 'Зусилля йдуть сюди, за кожного читання: кожен запит сам вирішує, що означають сирі поля.',
        de: 'Der Aufwand entsteht hier, bei jedem Lesen: Jede Abfrage entscheidet, was die rohen Felder bedeuten.',
      },
    },
    rq: {
      kind: 'result',
      title: query,
      sub: { en: 'flexible, needs skill', uk: 'гнучко, треба навичок', de: 'flexibel, braucht Können' },
      info: {
        en: 'Any question is possible, but it takes skill, and two people can interpret the same data differently.',
        uk: 'Можливе будь-яке питання, але потрібні навички, і двоє людей можуть витлумачити ті самі дані по-різному.',
        de: 'Jede Frage ist möglich, aber sie braucht Können, und zwei Personen können dieselben Daten verschieden deuten.',
      },
    },
    rn: { kind: 'note', title: { en: 'Cost paid at every read', uk: 'Ціна за кожного читання', de: 'Kosten bei jedem Lesen' } },
    effort: {
      kind: 'side',
      title: { en: 'Where the effort goes', uk: 'Куди йдуть зусилля', de: 'Wo der Aufwand entsteht' },
      sub: { en: 'before storage or at every query', uk: 'до збереження чи за кожного запиту', de: 'vor dem Speichern oder bei jeder Abfrage' },
      with: ['model', 'interpret'],
      info: {
        en: 'Both paths have to give the data a structure. Schema-on-write does it once, before storage; schema-on-read does it at every query.',
        uk: 'Обидва шляхи мусять надати даним структуру. Schema-on-write робить це раз, до збереження; schema-on-read — за кожного запиту.',
        de: 'Beide Wege müssen den Daten eine Struktur geben. Schema-on-Write tut es einmal vor dem Speichern, Schema-on-Read bei jeder Abfrage.',
      },
    },
  },
  groups: {
    write: { title: { en: 'Schema-on-write (warehouse)', uk: 'Schema-on-write (сховище)', de: 'Schema-on-Write (Warehouse)' }, members: ['ws', 'model', 'store', 'wq', 'wn'] },
    read: { title: { en: 'Schema-on-read (lake)', uk: 'Schema-on-read (озеро)', de: 'Schema-on-Read (Lake)' }, members: ['rs', 'raw', 'interpret', 'rq', 'rn'] },
  },
  edges: [['ws', 'model'], ['model', 'store'], ['store', 'wq'], ['rs', 'raw'], ['raw', 'interpret'], ['interpret', 'rq']],
  wide: {
    rows: ['ws model store wq effort', 'wn wn wn wn effort', 'rs raw interpret rq effort', 'rn rn rn rn effort'],
    cols: [0.75, 1, 1, 1, 0.85],
    gap: [24, 12],
  },
  narrow: { rows: ['ws rs', 'model raw', 'store interpret', 'wq rq', 'wn rn', 'effort effort'], gap: [10, 20] },
});
