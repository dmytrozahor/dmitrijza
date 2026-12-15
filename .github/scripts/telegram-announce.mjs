// Announces newly added posts in the Telegram channel. Run by .github/workflows/telegram.yml
// after a successful deploy. Plain Node (no dependencies).
//
// Rules, per post (content/<collection>/<slug>[.<lang>].md) with a file added in this deploy:
// - drafts are skipped; `telegram: false` in any language version opts the post out;
// - the Ukrainian version is posted if it exists (link ends in ?lang=uk);
// - without one, the post is announced only if its front-matter has `telegram: true`.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chatId, GH_TOKEN, HEAD_SHA, REPO, WORKFLOW_ID, RUN_ID } =
  process.env;
const SITE_URL = (process.env.SITE_URL ?? 'https://dmytrozah.dev').replace(/\/$/, '');

if (!token || !chatId) {
  console.log('::notice::TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set; skipping Telegram announcements.');
  process.exit(0);
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

// The commit of the previous successful deploy, so a push with several commits is covered.
async function previousDeploySha() {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${REPO}/actions/workflows/${WORKFLOW_ID}/runs?branch=main&status=success&per_page=20`,
      { headers: { Authorization: `Bearer ${GH_TOKEN}`, Accept: 'application/vnd.github+json' } },
    );
    const { workflow_runs = [] } = await res.json();
    const prev = workflow_runs.find((r) => r.id < Number(RUN_ID) && r.head_sha !== HEAD_SHA);
    if (prev) {
      git('cat-file', '-e', `${prev.head_sha}^{commit}`);
      return prev.head_sha;
    }
  } catch (e) {
    console.log(`Could not find the previous deploy (${e.message}); comparing with the parent commit.`);
  }
  return git('rev-parse', `${HEAD_SHA}^`);
}

// Minimal front-matter reader for the flat scalar fields used here.
function frontMatter(file) {
  const text = fs.readFileSync(file, 'utf8');
  const block = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
  const data = {};
  const lines = block.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^([A-Za-z]+):\s*(.*?)\s*$/);
    if (!m) continue;
    let v = m[2];
    if (v === '|' || v === '|-' || v === '>' || v === '>-') {
      // Block scalar: the following indented lines.
      const body = [];
      while (i + 1 < lines.length && (/^\s+\S/.test(lines[i + 1]) || lines[i + 1].trim() === '')) body.push(lines[++i]);
      const indent = Math.min(...body.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length));
      const text = body.map((l) => l.slice(indent)).join('\n').trim();
      data[m[1]] = v.startsWith('>') ? text.replace(/\n(?!\n)/g, ' ') : text;
      continue;
    }
    if (/^'.*'$/.test(v)) v = v.slice(1, -1).replace(/''/g, "'");
    else if (/^".*"$/.test(v)) v = JSON.parse(v);
    data[m[1]] = v === 'true' ? true : v === 'false' ? false : v;
  }
  return data;
}

const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function telegram(method, body) {
  if (process.env.DRY_RUN) return console.log(`[dry run] ${method}`, JSON.stringify(body, null, 2));
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!json.ok) throw new Error(`${method} failed: ${json.description ?? res.status}`);
}

const base = await previousDeploySha();
const added = git('diff', '--name-only', '--diff-filter=A', base, HEAD_SHA, '--', 'content/articles', 'content/blog')
  .split('\n')
  .filter((f) => /^content\/(articles|blog)\/.+\.md$/.test(f));
console.log(`Comparing ${base.slice(0, 7)}..${HEAD_SHA.slice(0, 7)}: ${added.length} new post file(s).`);

const posts = new Map(); // "<collection>/<slug>" -> collection, slug
for (const file of added) {
  const [, collection, rest] = file.match(/^content\/(articles|blog)\/(.+)\.md$/);
  const name = rest.replace(/\.(en|uk)$/, '');
  posts.set(`${collection}/${name}`, { collection, name, slug: name.toLowerCase().replace(/\s+/g, '-') });
}

let failed = false;
for (const { collection, name, slug } of posts.values()) {
  const variantFiles = ['', '.en', '.uk']
    .map((s) => `content/${collection}/${name}${s}.md`)
    .filter((f) => fs.existsSync(f));
  const variants = variantFiles.map((f) => ({ file: f, data: frontMatter(f) }));
  for (const v of variants) v.lang = v.data.lang ?? (v.file.endsWith('.uk.md') ? 'uk' : 'en');

  if (variants.length === 0 || variants.some((v) => v.data.draft === true)) continue;
  if (variants.some((v) => v.data.telegram === false)) {
    console.log(`${collection}/${slug}: telegram: false, skipped.`);
    continue;
  }
  const uk = variants.find((v) => v.lang === 'uk');
  const chosen = uk ?? (variants.some((v) => v.data.telegram === true) ? variants[0] : undefined);
  if (!chosen) {
    console.log(`${collection}/${slug}: no Ukrainian version and no "telegram: true", skipped.`);
    continue;
  }

  const link = `${SITE_URL}/${collection}/${slug}/` + (chosen.lang === 'en' ? '' : `?lang=${chosen.lang}`);
  // Telegram captions are limited to 1024 characters: shorten the description, never the link.
  const title = `<b>${escapeHtml(chosen.data.title ?? slug)}</b>`;
  let description = String(chosen.data.description ?? '');
  const room = 1024 - title.length - link.length - 8;
  if (description.length > room) description = `${description.slice(0, Math.max(0, room - 1))}…`;
  // `telegramCaption` in the front-matter replaces the default title + description text.
  const custom = chosen.data.telegramCaption ? escapeHtml(chosen.data.telegramCaption).slice(0, 1020 - link.length) : '';
  const caption = custom
    ? custom.includes(link) ? custom : `${custom}\n\n${link}`
    : [title, escapeHtml(description), link].filter(Boolean).join('\n\n');
  try {
    try {
      await telegram('sendPhoto', {
        chat_id: chatId,
        photo: `${SITE_URL}/og/${collection}/${slug}.png`,
        caption,
        parse_mode: 'HTML',
      });
    } catch (e) {
      console.log(`${collection}/${slug}: photo not sent (${e.message}); sending text only.`);
      await telegram('sendMessage', { chat_id: chatId, text: caption, parse_mode: 'HTML' });
    }
    console.log(`${collection}/${slug}: announced (${chosen.lang}).`);
  } catch (e) {
    failed = true;
    console.log(`::error::${collection}/${slug}: ${e.message}`);
  }
}
process.exit(failed ? 1 : 0);
