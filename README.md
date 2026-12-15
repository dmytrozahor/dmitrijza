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

## Telegram Instant View

Instant View is Telegram's in-app article reader. It needs a template for this site, which lives in
`docs/telegram-instant-view.txt`. Instant View does not run JavaScript, so a post in several languages also has
one page per language, e.g. `/blog/alter-mannheim/uk/`, showing only that version (not indexed by search
engines; its canonical address is `?lang=uk`).

1. Push the site so the pages are live.
2. Open <https://instantview.telegram.org/> and log in with Telegram, then go to **My Templates**.
3. Enter `https://dmytrozah.dev/blog/alter-mannheim/uk/` and open the editor.
4. Replace the editor's rules with the contents of `docs/telegram-instant-view.txt`.
5. Check the preview on the right, then try 2–3 more pages, e.g. `/articles/principia-mathematica/` (formulas)
   and an article with code. Fix the rules in the editor if anything is missing, and copy changes back here.
6. Copy the `rhash` value from the preview link the editor gives you (`https://t.me/iv?url=...&rhash=...`).
7. On GitHub: **Settings → Secrets and variables → Actions → Variables → New repository variable**,
   name `TELEGRAM_IV_RHASH`, value the rhash.
8. Optional: submit the template for Telegram's review, so plain links to the site open in Instant View for
   everyone. Without approval, only `t.me/iv?url=...&rhash=...` links do.

With the variable set, the Telegram workflow links posts through `https://t.me/iv?url=…&rhash=…`, which opens the
article in Instant View when tapped. A post with photos shows no link-preview card, so Instant View only opens
when the reader taps the link.

## Local development

```
npm install
npm run dev       # http://localhost:4321
npm run build && npm run preview
```
