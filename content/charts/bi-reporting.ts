import { defineDiagram } from '../../src/charts/diagram';

export default defineDiagram({
  eyebrow: 'Diagram · reporting',
  title: 'Two tracks from the same curated data',
  i18n: {
    uk: { eyebrow: 'Схема · звітність', title: 'Два напрями з тих самих курованих даних' },
    de: { eyebrow: 'Diagramm · Berichtswesen', title: 'Zwei Wege aus denselben kuratierten Daten' },
  },
  nodes: {
    zone: {
      title: { en: 'Consump\u00ADtion zone', uk: 'Зона спожи\u00ADвання', de: 'Konsum\u00ADzone' },
      sub: { en: 'curated, shared definitions', uk: 'куровані дані, спільні визначення', de: 'kuratiert, gemeinsame Definitionen' },
      info: {
        en: 'Both tracks start here, on governed data. That is why a standard report and a self-service answer can agree.',
        uk: 'Обидва напрями починаються тут, на керованих даних. Тому стандартний звіт і самостійна відповідь можуть збігатися.',
        de: 'Beide Wege beginnen hier, auf gesteuerten Daten. Deshalb können Standardbericht und Self-Service-Antwort übereinstimmen.',
      },
    },
    build: {
      title: { en: 'Specialist builds', uk: 'Фахівець будує', de: 'Spezialist baut' },
      sub: { en: 'the report', uk: 'звіт', de: 'den Bericht' },
      info: {
        en: 'One expert builds it on governed definitions, so everyone sees the same numbers.',
        uk: 'Один фахівець будує його на керованих визначеннях, тож усі бачать однакові числа.',
        de: 'Eine Fachkraft baut ihn auf gesteuerten Definitionen, sodass alle dieselben Zahlen sehen.',
      },
    },
    schedule: {
      title: { en: 'Scheduled', uk: 'За розкладом', de: 'Nach Zeitplan' },
      sub: { en: 'fixed layout', uk: 'фіксований макет', de: 'festes Layout' },
      info: {
        en: 'The weekly delivery report or the monthly management pack: same shape every time, easy to compare.',
        uk: 'Щотижневий звіт про доставку чи щомісячний пакет для керівництва: щоразу однаковий, легко порівняти.',
        de: 'Der wöchentliche Delivery-Bericht oder das monatliche Management-Paket: immer gleich aufgebaut, leicht zu vergleichen.',
      },
    },
    read: {
      kind: 'result',
      title: { en: 'Managers', uk: 'Менеджери', de: 'Manager' },
      sub: { en: 'read it', uk: 'читають', de: 'lesen ihn' },
      info: {
        en: 'They get the agreed numbers. Every new question becomes a change request and a wait.',
        uk: 'Отримують узгоджені числа. Кожне нове питання стає запитом на зміну й очікуванням.',
        de: 'Sie bekommen die abgestimmten Zahlen. Jede neue Frage wird zum Änderungsantrag und heißt warten.',
      },
    },
    sn: { kind: 'note', title: { en: 'New question: change request, then wait', uk: 'Нове питання: запит на зміну й очікування', de: 'Neue Frage: Änderungsantrag, dann warten' } },
    layer: {
      title: { en: 'Semantic layer', uk: 'Семантичний шар', de: 'Semantische Schicht' },
      sub: { en: 'or OLAP model', uk: 'або OLAP-модель', de: 'oder OLAP-Modell' },
      info: {
        en: 'Translates tables into the terms managers use, such as team, month or lead time.',
        uk: 'Перекладає таблиці на терміни, якими користуються менеджери: команда, місяць, lead time.',
        de: 'Übersetzt Tabellen in Begriffe, die Manager verwenden, etwa Team, Monat oder Lead Time.',
      },
    },
    filter: {
      title: { en: 'Manager filters', uk: 'Менеджер фільтрує', de: 'Manager filtert' },
      sub: { en: 'slices, combines', uk: 'нарізає, поєднує', de: 'schneidet, kombiniert' },
      info: {
        en: 'In a BI tool, without SQL and without waiting for IT.',
        uk: 'У BI-інструменті, без SQL і без очікування на ІТ.',
        de: 'In einem BI-Tool, ohne SQL und ohne auf die IT zu warten.',
      },
    },
    answer: {
      kind: 'result',
      title: { en: 'Answer', uk: 'Відповідь', de: 'Antwort' },
      sub: { en: 'on the spot', uk: 'одразу', de: 'sofort' },
      info: {
        en: 'Immediate, and trustworthy only on curated data. On raw data every manager gets a different answer.',
        uk: 'Миттєва, але надійна лише на курованих даних. На сирих даних кожен менеджер отримує іншу відповідь.',
        de: 'Sofort da, aber nur auf kuratierten Daten verlässlich. Auf Rohdaten bekommt jeder Manager eine andere Antwort.',
      },
    },
    an: { kind: 'note', title: { en: 'Works only on curated data', uk: 'Працює лише на курованих даних', de: 'Funktioniert nur auf kuratierten Daten' } },
  },
  groups: {
    standard: { title: { en: 'Standard reports', uk: 'Стандартні звіти', de: 'Standard\u00ADberichte' }, members: ['build', 'schedule', 'read', 'sn'] },
    self: { title: { en: 'Self-service ad-hoc reports', uk: 'Self-service ad-hoc звіти', de: 'Self-Service ad hoc' }, members: ['layer', 'filter', 'answer', 'an'] },
  },
  edges: [
    ['zone', ['build', 'layer']],
    ['build', 'schedule'], ['schedule', 'read'],
    ['layer', 'filter'], ['filter', 'answer'],
  ],
  wide: { rows: ['zone build schedule read', 'zone sn sn sn', 'zone layer filter answer', 'zone an an an'], cols: [0.8, 1, 1, 0.9], gap: [30, 12] },
  narrow: {
    rows: ['zone zone', 'build layer', 'schedule filter', 'read answer', 'sn an'],
    edges: [['zone', ['standard', 'self']], ['build', 'schedule'], ['schedule', 'read'], ['layer', 'filter'], ['filter', 'answer']],
    gap: [10, 20],
  },
});
