// Announces newly added posts in the Telegram channel. Run by .github/workflows/telegram.yml
// after a successful deploy. Plain Node (no dependencies).
//
// Rules, per post (content/<collection>/<slug>[.<lang>].md) with a file added in this deploy:
// - drafts are skipped; `telegram: false` in any language version opts the post out;
// - the Ukrainian version is posted if it exists (link to its single-language page /<slug>/uk/);
// - without one, the post is announced only if its front-matter has `telegram: true`;
// - photos: `telegramPhotos` (paths relative to the Markdown file), else the cover and the images in the text.
//   The text comes first with the photos below it (an album, or one photo); without photos, the text with the link preview below.
// - layout: category label, bold title, italic description, a "Read in full" link and hashtags from `tags`
//   (see formatPost); `telegramCaption` replaces the title and description, keeping its paragraphs.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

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

// Minimal front-matter reader: scalars, block scalars (|, >) and string lists ([a, b] or "- a" lines).
function readPost(file) {
  const text = fs.readFileSync(file, 'utf8');
  const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const block = fm?.[1] ?? '';
  const data = {};
  const unquote = (v) => {
    if (/^'.*'$/.test(v)) return v.slice(1, -1).replace(/''/g, "'");
    if (/^".*"$/.test(v)) return JSON.parse(v);
    return v;
  };
  const lines = block.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^([A-Za-z]+):\s*(.*?)\s*$/);
    if (!m) continue;
    const v = m[2];
    if (v === '|' || v === '|-' || v === '>' || v === '>-') {
      // Block scalar: the following indented lines.
      const body = [];
      while (i + 1 < lines.length && (/^\s+\S/.test(lines[i + 1]) || lines[i + 1].trim() === '')) body.push(lines[++i]);
      const indent = Math.min(...body.filter((l) => l.trim()).map((l) => l.match(/^\s*/)[0].length));
      const value = body.map((l) => l.slice(indent)).join('\n').trim();
      data[m[1]] = v.startsWith('>') ? value.replace(/\n(?!\n)/g, ' ') : value;
    } else if (v === '') {
      // "- item" list, if one follows.
      const items = [];
      while (i + 1 < lines.length && /^\s*-\s+/.test(lines[i + 1])) items.push(unquote(lines[++i].replace(/^\s*-\s+/, '').trim()));
      if (items.length) data[m[1]] = items;
    } else if (/^\[.*\]$/.test(v)) {
      data[m[1]] = v.slice(1, -1).split(',').map((s) => unquote(s.trim())).filter(Boolean);
    } else {
      const u = unquote(v);
      data[m[1]] = u === 'true' ? true : u === 'false' ? false : u;
    }
  }
  return { data, body: fm ? text.slice(fm[0].length) : text };
}

const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Pixel size of a JPEG or PNG, read from its header.
function imageSize(buf) {
  if (buf[0] === 0x89 && buf.toString('ascii', 1, 4) === 'PNG') return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let o = 2;
    while (o < buf.length) {
      if (buf[o] !== 0xff) return undefined;
      const marker = buf[o + 1];
      const len = buf.readUInt16BE(o + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker))
        return { h: buf.readUInt16BE(o + 5), w: buf.readUInt16BE(o + 7) };
      o += 2 + len;
    }
  }
  return undefined;
}

// Photos for the post: `telegramPhotos`, else the cover plus the images in the text, in order (max 10).
// Telegram limits: 10 MB per photo, width + height at most 10000.
function photosFor(post, dir) {
  const listed = Array.isArray(post.data.telegramPhotos) ? post.data.telegramPhotos : undefined;
  const inBody = [...post.body.matchAll(/!\[[^\]]*\]\(\s*<?([^)\s>]+)>?/g)].map((m) => m[1]);
  const candidates = listed ?? [post.data.cover, ...inBody].filter(Boolean);
  const seen = new Set();
  const photos = [];
  for (const rel of candidates) {
    if (/^[a-z]+:/i.test(rel)) continue; // only files from the repository
    const file = path.normalize(path.join(dir, rel));
    if (seen.has(file)) continue;
    seen.add(file);
    if (!/\.(jpe?g|png)$/i.test(file) || !fs.existsSync(file)) {
      console.log(`  skipping ${rel}: not a JPEG/PNG file in the repository`);
      continue;
    }
    const buf = fs.readFileSync(file);
    const size = imageSize(buf);
    if (buf.length > 10 * 1024 * 1024 || !size || size.w + size.h > 10000) {
      console.log(`  skipping ${rel}: over Telegram's photo limits`);
      continue;
    }
    photos.push({ file, name: path.basename(file), bytes: buf.length, ...size, buf });
    if (photos.length === 10) break;
  }
  return photos;
}

async function telegram(method, fields, photos = [], singleField) {
  if (process.env.DRY_RUN) {
    console.log(`[dry run] ${method}`);
    for (const [k, v] of Object.entries(fields)) console.log(`  ${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`);
    for (const [i, p] of photos.entries())
      console.log(`  ${singleField ?? `photo${i}`}: ${p.name} (${(p.bytes / 1024).toFixed(0)} KB, ${p.w}x${p.h}, w+h=${p.w + p.h})`);
    return;
  }
  const form = new FormData();
  for (const [k, v] of Object.entries(fields)) form.append(k, typeof v === 'string' ? v : JSON.stringify(v));
  for (const [i, p] of photos.entries()) form.append(singleField ?? `photo${i}`, new Blob([p.buf], { type: /\.png$/i.test(p.name) ? 'image/png' : 'image/jpeg' }), p.name);
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: 'POST', body: form });
  const json = await res.json().catch(() => ({}));
  if (!json.ok) throw new Error(`${method} failed: ${json.description ?? res.status}`);
  const ids = [json.result].flat().map((m) => m?.message_id).filter(Boolean);
  if (ids.length) console.log(`  message id(s): ${ids.join(', ')}`);
  return json.result;
}

const CAPTION_LIMIT = 1024;

// Message layout (HTML parse mode), the same for every post:
//   <category label>
//   <b>Title</b>
//   <i>lead</i>           (description, or the custom `telegramCaption` as plain paragraphs)
//   Read in full ->       (a link, not a bare URL)
//   #tag #tag             (from `tags`, max 5)
const LABELS = {
  uk: { articles: 'Стаття', blog: 'Блог', more: 'Читати повністю →' },
  en: { articles: 'Article', blog: 'Blog', more: 'Read in full →' },
};
const CATEGORY = {
  uk: { mathematics: 'Математика', programming: 'Програмування', personal: 'Поза кодом' },
  en: { mathematics: 'Mathematics', programming: 'Programming', personal: 'Beyond code' },
};
const SKIP_TAGS = new Set(['personal']);
const hashtag = (t) => {
  const h = String(t).normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_+|_+$/g, '');
  return h && !/^\d+$/.test(h) ? `#${h}` : '';
};

function formatPost(post, collection, link, slug) {
  const lang = post.lang === 'uk' ? 'uk' : 'en';
  const L = LABELS[lang];
  const category = post.data.category && CATEGORY[lang][post.data.category];
  const label = `${collection === 'blog' ? '✍️' : '📄'} ${L[collection] ?? ''}${category ? ` · ${category}` : ''}`;
  const title = `<b>${escapeHtml(post.data.title ?? slug)}</b>`;
  const more = `<a href="${escapeHtml(link)}">${L.more}</a>`;
  const tags = [...new Set((post.data.tags ?? []).filter((t) => !SKIP_TAGS.has(t)).map(hashtag).filter(Boolean))]
    .slice(0, 5)
    .join(' ');

  let lead;
  if (post.data.telegramCaption) {
    // A custom caption keeps its paragraphs; its first paragraph is set in bold as a kicker
    // when it is a short line (like "ALTER BLEIBT!").
    // Paragraphs that only point to the site are dropped: the "Read in full" link replaces them.
    const paras = String(post.data.telegramCaption)
      .trim()
      .split(/\n\s*\n/)
      .filter((p) => !p.includes(SITE_URL))
      .map((p) => escapeHtml(p.trim()));
    if (paras.length > 1 && paras[0].length <= 40 && !paras[0].includes('\n')) paras[0] = `<b>${paras[0]}</b>`;
    lead = paras.join('\n\n');
  } else {
    lead = post.data.description ? `<i>${escapeHtml(post.data.description)}</i>` : '';
  }

  const head = post.data.telegramCaption ? [label] : [label, title];
  const parts = (l) => [head.join('\n'), l, more, tags].filter(Boolean).join('\n\n');
  let text = parts(lead);
  if (text.length > CAPTION_LIMIT && !post.data.telegramCaption && post.data.description) {
    // Shorten the description so the whole post still fits under the photos as one caption.
    const plain = escapeHtml(post.data.description);
    const room = Math.max(0, plain.length - (text.length - CAPTION_LIMIT) - 1);
    text = parts(`<i>${plain.slice(0, room).replace(/&[^;]*$/, '').trimEnd()}…</i>`);
  }
  return text;
}

// A manual run can fix a post that is already in the channel instead of sending a new one:
// EDIT_MESSAGE_ID is the post's number (t.me/<channel>/<number>; for an album, its first photo).
const editId = process.env.EDIT_MESSAGE_ID?.trim();

const firstId = (result) => [result].flat()[0]?.message_id;

// Message numbers of announced posts ("<collection>/<slug>": number), for the comments under each post.
// The workflow commits this file back to main when it changes.
const POSTS_FILE = 'src/data/telegram-posts.json';
const postIds = fs.existsSync(POSTS_FILE) ? JSON.parse(fs.readFileSync(POSTS_FILE, 'utf8')) : {};
let idsChanged = false;

async function announce({ text, link, photos }) {
  const fits = text.length <= CAPTION_LIMIT;
  if (editId) {
    if (photos.length && fits) {
      console.log(`  editing the caption of message ${editId}`);
      await telegram('editMessageCaption', { chat_id: chatId, message_id: editId, caption: text, parse_mode: 'HTML', show_caption_above_media: true });
    } else {
      console.log(`  editing the text of message ${editId}`);
      await telegram('editMessageText', { chat_id: chatId, message_id: editId, text, parse_mode: 'HTML', link_preview_options: photos.length ? { is_disabled: true } : { url: link, prefer_large_media: true, show_above_text: false } });
    }
    return;
  }
  // Text first, photos below it (Bot API 7.4+: show_caption_above_media).
  const caption = fits ? { caption: text, parse_mode: 'HTML', show_caption_above_media: true } : {};
  const textMessage = (preview) => telegram('sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', link_preview_options: preview });

  if (photos.length === 0) {
    // No photos: the text, with the site's share card shown large below it.
    console.log(`  no photos; text with link preview below, ${text.length} chars`);
    return firstId(await textMessage({ url: link, prefer_large_media: true, show_above_text: false }));
  }
  // Too long for a caption: send the text on its own first, then the photos.
  // The first message sent is the one the channel's discussion (comments) attaches to.
  const textSent = fits ? undefined : await textMessage({ is_disabled: true });

  if (photos.length > 1) {
    // An album; the caption sits on the first item and is shown above the photos.
    // Telegram requires show_caption_above_media to be the same on every item of an album.
    const media = photos.map((_, i) => ({ type: 'photo', media: `attach://photo${i}`, show_caption_above_media: fits, ...(i === 0 ? caption : {}) }));
    console.log(`  album of ${photos.length}; ${fits ? `caption above the photos, ${text.length} chars` : 'text sent first as its own message'}`);
    const album = await telegram('sendMediaGroup', { chat_id: chatId, media }, photos);
    return firstId(textSent ?? album);
  } else {
    console.log(`  one photo; ${fits ? `caption above it, ${text.length} chars` : 'text sent first as its own message'}`);
    const photo = await telegram('sendPhoto', { chat_id: chatId, ...caption }, photos, 'photo');
    return firstId(textSent ?? photo);
  }
}

// A manual run (workflow_dispatch) can name the commit to compare from, e.g. to post again what a run
// without secrets skipped.
const base = process.env.BASE_SHA?.trim() ? git('rev-parse', process.env.BASE_SHA.trim()) : await previousDeploySha();
const added = git('diff', '--name-only', '--diff-filter=A', base, HEAD_SHA, '--', 'content/articles', 'content/blog')
  .split('\n')
  .filter((f) => /^content\/(articles|blog)\/.+\.md$/.test(f));
console.log(`Comparing ${base.slice(0, 7)}..${HEAD_SHA.slice(0, 7)}: ${added.length} new post file(s).`);
if (editId && new Set(added.map((f) => f.replace(/\.(en|uk|de)\.md$/, '.md'))).size !== 1) {
  console.log(`::error::Editing message ${editId} needs exactly one post in the range; found ${added.length} file(s).`);
  process.exit(1);
}

const posts = new Map(); // "<collection>/<name>" -> collection, file name, URL slug
for (const file of added) {
  const [, collection, rest] = file.match(/^content\/(articles|blog)\/(.+)\.md$/);
  const name = rest.replace(/\.(en|uk|de)$/, '');
  posts.set(`${collection}/${name}`, { collection, name, slug: name.toLowerCase().replace(/\s+/g, '-') });
}

let failed = false;
for (const { collection, name, slug } of posts.values()) {
  const variants = ['', '.en', '.uk', '.de']
    .map((s) => `content/${collection}/${name}${s}.md`)
    .filter((f) => fs.existsSync(f))
    .map((file) => ({ file, ...readPost(file) }));
  for (const v of variants) v.lang = v.data.lang ?? (v.file.match(/\.(uk|de)\.md$/)?.[1] ?? 'en');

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

  // Posts in several languages link to their single-language page /<slug>/<lang>/: it shows that
  // language without JavaScript, so Telegram's Instant View opens it in the same language.
  const link = variants.length > 1 ? `${SITE_URL}/${collection}/${slug}/${chosen.lang}/` : `${SITE_URL}/${collection}/${slug}/`;
  let text = formatPost(chosen, collection, link, slug);

  // Optional: link through Telegram Instant View (repository variable TELEGRAM_IV_RHASH, see README.md).
  // Off by default: until Telegram approves the template, t.me/iv links fail in Telegram Desktop
  // ("this user doesn't seem to exist"), so posts link to the site itself.
  // Instant View reads the page without JavaScript, so posts in several languages link to their
  // single-language page /<slug>/<lang>/ instead of ?lang=.
  const rhash = process.env.TELEGRAM_IV_RHASH?.trim();
  if (rhash) {
    const page = variants.length > 1 ? `${SITE_URL}/${collection}/${slug}/${chosen.lang}/` : `${SITE_URL}/${collection}/${slug}/`;
    const ivLink = `https://t.me/iv?url=${encodeURIComponent(page)}&rhash=${encodeURIComponent(rhash)}`;
    text = text.split(escapeHtml(link)).join(escapeHtml(ivLink));
  }

  console.log(`${collection}/${slug} (${chosen.lang}):`);
  const photos = photosFor(chosen, path.dirname(chosen.file));
  try {
    const id = await announce({ text, link, photos });
    console.log(`${collection}/${slug}: announced.`);
    if (id && !editId && !process.env.DRY_RUN) {
      postIds[`${collection}/${slug}`] = id;
      idsChanged = true;
    }
  } catch (e) {
    failed = true;
    console.log(`::error::${collection}/${slug}: ${e.message}`);
  }
}
if (idsChanged) {
  const sorted = Object.fromEntries(Object.entries(postIds).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(POSTS_FILE, `${JSON.stringify(sorted, null, 2)}\n`);
  console.log(`Recorded message numbers in ${POSTS_FILE}.`);
}
process.exit(failed ? 1 : 0);
