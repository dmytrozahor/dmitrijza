// Languages a post can be written in. English is the default.
// A translation lives next to the English file: content/<collection>/<slug>.<lang>.md
export const langs = ['en', 'uk', 'de'] as const;
export type Lang = (typeof langs)[number];
export const defaultLang: Lang = 'en';

export const langInfo: Record<Lang, { label: string; short: string; locale: string; og: string }> = {
  en: { label: 'English', short: 'EN', locale: 'en-GB', og: 'en_US' },
  uk: { label: 'Українська', short: 'UK', locale: 'uk-UA', og: 'uk_UA' },
  de: { label: 'Deutsch', short: 'DE', locale: 'de-DE', og: 'de_DE' },
};

// Interface text ("chrome"). Only English is used for now; fill in `uk` to translate the chrome later.
export const ui = {
  en: {
    minRead: 'min read',
    contents: 'Contents',
    older: '← older',
    newer: 'newer →',
    updated: 'updated',
    language: 'Language',
  },
} as const satisfies Partial<Record<Lang, Record<string, string>>>;

export const t = ui.en;
