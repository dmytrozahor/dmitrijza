# dmytrozah.dev

Personal site built with [Astro](https://astro.build). Posts are Markdown files in `content/articles` and
`content/blog`; pushing to `main` builds and deploys the site to GitHub Pages.

## Translations

English is the default. A translation sits next to the English file with the language code before `.md`:

```
content/blog/alter-mannheim.md      # English
content/blog/alter-mannheim.uk.md   # Ukrainian, front-matter: lang: uk
```

Both versions share one URL, `/blog/alter-mannheim/`. Add `?lang=uk` to show the Ukrainian version; without
it (or with an unknown value) the English one is shown. A post may exist in Ukrainian only; then that is its
default. Languages are configured in `src/i18n.ts`.

## Telegram announcements

After each successful deploy, `.github/workflows/telegram.yml` posts newly added posts to a Telegram channel:
the Ukrainian version if there is one (linking to `?lang=uk`), with the post's share image. Posts without a
Ukrainian version are only announced with `telegram: true` in their front-matter; `telegram: false` opts a post
out.

To turn it on:

1. In Telegram, talk to [@BotFather](https://t.me/BotFather), send `/newbot` and copy the bot token.
2. Add the bot to your channel as an administrator allowed to post messages.
3. In this repository on GitHub: **Settings → Secrets and variables → Actions → New repository secret**, add
   - `TELEGRAM_BOT_TOKEN`: the token from step 1,
   - `TELEGRAM_CHAT_ID`: the channel's `@username`, or its numeric id (starts with `-100`) for a private channel.

Until both secrets exist, the workflow only logs a notice and does nothing.

## Local development

```
npm install
npm run dev       # http://localhost:4321
npm run build && npm run preview
```
