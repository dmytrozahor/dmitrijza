import { defineDiagram } from '../../src/charts/diagram';

export default defineDiagram({
  eyebrow: 'Diagram · star schema',
  title: 'One table of events, joined by keys to the tables that describe them',
  i18n: {
    uk: { eyebrow: 'Схема · зірка', title: 'Одна таблиця подій, з’єднана ключами з таблицями, що їх описують' },
    de: { eyebrow: 'Diagramm · Sternschema', title: 'Eine Tabelle mit Ereignissen, über Schlüssel mit beschreibenden Tabellen verbunden' },
  },
  nodes: {
    date: {
      title: 'dim_date',
      sub: { en: 'date_key\nday, week, month, quarter, year', uk: 'date_key\nдень, тиждень, місяць, квартал, рік', de: 'date_key\nTag, Woche, Monat, Quartal, Jahr' },
      info: {
        en: 'Joins through date_key. Answers “when”: compare this quarter with the last one, or group by week.',
        uk: 'З’єднується через date_key. Відповідає на «коли»: порівняти цей квартал із минулим або згрупувати за тижнями.',
        de: 'Verbunden über date_key. Beantwortet „wann“: dieses Quartal mit dem letzten vergleichen oder nach Woche gruppieren.',
      },
    },
    team: {
      title: 'dim_team',
      sub: { en: 'team_key\nteam, department', uk: 'team_key\nкоманда, відділ', de: 'team_key\nTeam, Abteilung' },
      info: {
        en: 'Joins through team_key. Answers “who”: deployments per team, rolled up to the department.',
        uk: 'З’єднується через team_key. Відповідає на «хто»: розгортання за командами, згорнуті до відділу.',
        de: 'Verbunden über team_key. Beantwortet „wer“: Deployments pro Team, zusammengefasst zur Abteilung.',
      },
    },
    fact: {
      kind: 'result',
      title: 'fact_deployment',
      sub: 'date_key, team_key, service_key, env_key\nlead_time_min, failed',
      info: {
        en: 'One row per deployment. The keys point to the four dimensions; lead_time_min and failed are the measures you add up or average.',
        uk: 'Один рядок на розгортання. Ключі ведуть до чотирьох вимірів, а lead_time_min і failed — показники, які сумують чи усереднюють.',
        de: 'Eine Zeile pro Deployment. Die Schlüssel zeigen auf die vier Dimensionen; lead_time_min und failed sind die Kennzahlen, die man summiert oder mittelt.',
      },
    },
    service: {
      title: 'dim_service',
      sub: { en: 'service_key\nservice, owner team', uk: 'service_key\nсервіс, команда-власник', de: 'service_key\nService, Owner-Team' },
      info: {
        en: 'Joins through service_key. Answers “what”: which service was deployed and who owns it.',
        uk: 'З’єднується через service_key. Відповідає на «що»: який сервіс розгорнули і хто ним володіє.',
        de: 'Verbunden über service_key. Beantwortet „was“: welcher Service ausgerollt wurde und wem er gehört.',
      },
    },
    env: {
      title: 'dim_environ\u00ADment',
      sub: 'env_key\nstaging, production',
      info: {
        en: 'Joins through env_key. Answers “where”: keep production and leave staging out.',
        uk: 'З’єднується через env_key. Відповідає на «де»: лишити production і відкинути staging.',
        de: 'Verbunden über env_key. Beantwortet „wo“: nur Production behalten, Staging weglassen.',
      },
    },
  },
  edges: [[['date', 'team', 'service', 'env'], 'fact', { plain: true, diagonal: true }]],
  wide: { rows: ['date . team', '. fact .', 'service . env'], cols: [1, 1.1, 1], gap: [50, 40] },
  narrow: { rows: ['date team', 'fact fact', 'service env'], edges: [[['date', 'team', 'service', 'env'], 'fact', { plain: true }]], gap: [12, 24] },
});
