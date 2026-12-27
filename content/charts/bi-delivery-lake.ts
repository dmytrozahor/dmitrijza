import { defineDiagram } from '../../src/charts/diagram';

const tools = ['issues', 'git', 'pipelines', 'incidents', 'other'];

export default defineDiagram({
  eyebrow: 'Diagram · case study',
  title: 'From delivery tools to managers, through five zones',
  source: 'Illustrative and simplified. Not the exact production architecture.',
  i18n: {
    uk: { eyebrow: 'Схема · приклад', title: 'Від інструментів доставки до менеджерів через п’ять зон', source: 'Ілюстративно і спрощено. Не точна продакшн-архітектура.' },
    de: { eyebrow: 'Diagramm · Fallstudie', title: 'Von Delivery-Tools zu Managern, durch fünf Zonen', source: 'Illustrativ und vereinfacht. Nicht die exakte Produktionsarchitektur.' },
  },
  nodes: {
    issues: {
      kind: 'source',
      title: { en: 'Issue tracker', uk: 'Трекер задач', de: 'Ticket\u00ADsystem' },
      info: { en: 'Planned work: when an issue was opened, moved and closed.', uk: 'Запланована робота: коли задачу відкрили, пересунули й закрили.', de: 'Geplante Arbeit: wann ein Ticket geöffnet, bewegt und geschlossen wurde.' },
    },
    git: {
      kind: 'source',
      title: { en: 'Version control', uk: 'Контроль версій', de: 'Versions\u00ADkontrolle' },
      info: { en: 'Commits and merges. The commit time is where change lead time starts.', uk: 'Коміти й злиття. Від часу коміту відлічують change lead time.', de: 'Commits und Merges. Mit dem Commit beginnt die Change Lead Time.' },
    },
    pipelines: {
      kind: 'source',
      title: { en: 'CI/CD pipelines', uk: 'CI/CD-конвеєри', de: 'CI/CD-Pipelines' },
      info: { en: 'Builds and deployments: how often software ships, and when it reached production.', uk: 'Збірки й розгортання: як часто виходить софт і коли він потрапив у production.', de: 'Builds und Deployments: wie oft Software ausgeliefert wird und wann sie in Produktion ankam.' },
    },
    incidents: {
      kind: 'source',
      title: { en: 'Incident / on-call', uk: 'Інциденти, чергування', de: 'Störungen, Bereitschaft' },
      info: { en: 'Failures and recoveries: which deployment broke something, and when it was fixed.', uk: 'Збої й відновлення: яке розгортання щось зламало і коли це полагодили.', de: 'Ausfälle und Wiederherstellung: welches Deployment etwas kaputt machte und wann es behoben war.' },
    },
    other: {
      kind: 'source',
      title: { en: 'Other tools', uk: 'Інші системи', de: 'Andere Tools' },
      info: { en: 'Anything else on the way from idea to production.', uk: 'Усе інше на шляху від ідеї до production.', de: 'Alles andere auf dem Weg von der Idee zur Produktion.' },
    },
    loading: {
      title: { en: 'Transient loading zone', uk: 'Транзитна зона', de: 'Transiente Ladezone' },
      sub: { en: 'temporary landing, basic checks', uk: 'тимчасове приймання, базові перевірки', de: 'kurze Landung, Basis\u00ADprüfungen' },
      info: {
        en: 'A short-lived landing area: is the file complete, is the format right? Nothing stays here long.',
        uk: 'Короткий майданчик для приймання: чи файл повний, чи формат правильний? Тут нічого не затримується.',
        de: 'Ein kurzlebiger Landebereich: Ist die Datei vollständig, stimmt das Format? Hier bleibt nichts lange.',
      },
    },
    raw: {
      title: { en: 'Raw data zone', uk: 'Зона сирих даних', de: 'Rohdaten\u00ADzone' },
      sub: { en: 'source format, append-only, full history', uk: 'вихідний формат, лише допи\u00ADсування, уся історія', de: 'Quellformat, nur ergänzt, volle Historie' },
      info: {
        en: 'The lake’s memory. If the definition of a failed deployment changes, the whole history can be recomputed from here.',
        uk: 'Пам’ять озера. Якщо зміниться визначення невдалого розгортання, звідси можна перерахувати всю історію.',
        de: 'Das Gedächtnis des Lakes. Ändert sich die Definition eines fehlgeschlagenen Deployments, lässt sich von hier die ganze Historie neu berechnen.',
      },
    },
    curated: {
      title: { en: 'Curated zone', uk: 'Курована зона', de: 'Kuratierte Zone' },
      sub: { en: 'typed, dedupli\u00ADcated, conformed IDs, facts + dimensions', uk: 'типізовані, без дублікатів, спільні ID, факти + виміри', de: 'typisiert, dedupli\u00ADziert, einheitliche IDs, Fakten + Dimen\u00ADsionen' },
      info: {
        en: 'The warehouse discipline: every team, service and deployment has one definition here.',
        uk: 'Дисципліна сховища: тут кожна команда, сервіс і розгортання мають одне визначення.',
        de: 'Die Warehouse-Disziplin: Jedes Team, jeder Service und jedes Deployment hat hier genau eine Definition.',
      },
    },
    consumption: {
      title: { en: 'Consump\u00ADtion zone', uk: 'Зона спожи\u00ADвання', de: 'Konsum\u00ADzone' },
      sub: { en: 'DORA mart + OLAP model', uk: 'вітрина DORA + OLAP-модель', de: 'DORA-Mart + OLAP-Modell' },
      info: {
        en: 'A mart with only what delivery reporting needs: the full DORA set and other metrics, ready to roll up or drill down.',
        uk: 'Вітрина лише з тим, що потрібно звітам про доставку: повний набір DORA та інші метрики, готові до згортання й деталізації.',
        de: 'Ein Mart nur mit dem, was die Delivery-Berichte brauchen: alle DORA-Metriken und weitere, bereit für Roll-up und Drill-down.',
      },
    },
    sandbox: {
      kind: 'side',
      title: { en: 'Discovery sandbox', uk: 'Пісочниця', de: 'Discovery-Sandbox' },
      sub: { en: 'free exploration, not governed', uk: 'вільне дослідження, без правил керованих зон', de: 'freies Erkunden, nicht gesteuert' },
      info: {
        en: 'Where a new metric is tried on real data before it is promoted into the governed zones.',
        uk: 'Тут нову метрику пробують на реальних даних, перш ніж перенести її в керовані зони.',
        de: 'Hier wird eine neue Metrik an echten Daten erprobt, bevor sie in die gesteuerten Zonen kommt.',
      },
    },
    catalog: {
      kind: 'side',
      title: { en: 'Metadata catalog', uk: 'Каталог метаданих', de: 'Metadaten\u00ADkatalog' },
      sub: { en: 'quality checks and access rules for all zones', uk: 'перевірки якості й правила доступу для всіх зон', de: 'Qualitäts\u00ADprüfungen und Zugriffs\u00ADregeln für alle Zonen' },
      with: ['loading', 'raw', 'curated', 'consumption', 'sandbox'],
      info: {
        en: 'Spans every zone. It says what each data set is, who owns it and how far to trust it, which keeps the lake from becoming a swamp.',
        uk: 'Охоплює всі зони. Каже, що це за набір даних, хто за нього відповідає і наскільки йому довіряти, тож озеро не стає болотом.',
        de: 'Umfasst alle Zonen. Er sagt, was ein Datensatz ist, wem er gehört und wie weit man ihm trauen kann. So wird der Lake nicht zum Sumpf.',
      },
    },
    standard: {
      title: { en: 'Standard reports', uk: 'Стандартні звіти', de: 'Standard\u00ADberichte' },
      sub: { en: 'fixed, scheduled', uk: 'фіксовані, регулярні', de: 'fest, regelmäßig' },
      info: { en: 'For the regular management rhythm: the same numbers in the same shape every time.', uk: 'Для регулярного ритму керівництва: щоразу ті самі числа в тому самому вигляді.', de: 'Für den regelmäßigen Management-Rhythmus: dieselben Zahlen, immer gleich aufgebaut.' },
    },
    self: {
      title: 'Self-service',
      sub: { en: 'ad-hoc reports', uk: 'ad-hoc звіти', de: 'Ad-hoc-Berichte' },
      info: { en: 'For the questions nobody planned: from a quarter down to a single week, without SQL.', uk: 'Для питань, яких ніхто не планував: від кварталу до окремого тижня, без SQL.', de: 'Für die Fragen, die niemand geplant hat: vom Quartal bis zur einzelnen Woche, ohne SQL.' },
    },
    managers: {
      kind: 'result',
      title: { en: 'Managers, stake\u00ADholders', uk: 'Керівники, стейк\u00ADхолдери', de: 'Manager, Stake\u00ADholder' },
      info: {
        en: 'They get a shared view of how fast and how safely the teams deliver software.',
        uk: 'Отримують спільну картину того, як швидко й наскільки безпечно команди постачають софт.',
        de: 'Sie bekommen ein gemeinsames Bild davon, wie schnell und wie sicher die Teams Software liefern.',
      },
    },
  },
  groups: {
    lake: { title: { en: 'Data lake', uk: 'Озеро даних', de: 'Data Lake' }, members: ['loading', 'raw', 'curated', 'consumption', 'sandbox', 'catalog'] },
    reporting: { title: { en: 'Reporting', uk: 'Звітність', de: 'Berichtswesen' }, members: ['standard', 'self'] },
  },
  edges: [
    [tools, 'loading'],
    ['loading', 'raw'], ['raw', 'curated'], ['curated', 'consumption'],
    [['raw', 'curated'], 'sandbox', { dashed: true }],
    ['consumption', ['standard', 'self']],
    [['standard', 'self'], 'managers'],
  ],
  wide: {
    rows: ['tools loading raw curated consumption reports', '. . sandbox sandbox . managers', '. catalog catalog catalog catalog managers'],
    cells: { tools: { nodes: tools }, reports: { nodes: ['standard', 'self'] } },
    cols: [0.95, 0.95, 0.95, 1.05, 1, 1.1],
    gap: [12, 20],
    edges: [
      [tools, 'loading'],
      ['loading', 'raw'], ['raw', 'curated'], ['curated', 'consumption'],
      [['raw', 'curated'], 'sandbox', { dashed: true }],
      ['consumption', ['standard', 'self']],
      ['reporting', 'managers'],
    ],
  },
  narrow: {
    rows: ['tools tools', 'loading loading', 'raw .', 'curated .', 'consumption .', 'sandbox .', 'catalog catalog', 'reports reports', 'managers managers'],
    cells: { tools: { nodes: tools, across: 2 }, reports: { nodes: ['standard', 'self'], across: 2 } },
    cols: [1, 0.02],
    gap: [14, 18],
    edges: [
      ['tools', 'loading'],
      ['loading', 'raw'], ['raw', 'curated'], ['curated', 'consumption'],
      [['raw', 'curated'], 'sandbox', { dashed: true, side: true }],
      ['lake', 'reporting'],
      ['reporting', 'managers'],
    ],
  },
});
