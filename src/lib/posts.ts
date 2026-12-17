import { getCollection, type CollectionEntry } from 'astro:content';
import { categories, site, type Category } from '../site.config';
import { defaultLang, langInfo, langs, type Lang } from '../i18n';

export type Kind = 'articles' | 'blog';

/** One language version of a post. Its `id` is the shared slug (without the ".uk" suffix). */
export type Variant = CollectionEntry<Kind> & { lang: Lang };

/**
 * A post as the site shows it: its default-language version (English if there is one,
 * otherwise the only language), plus every language version in `variants`.
 */
export type Post = Variant & { variants: Variant[] };

export const kindLabel: Record<Kind, string> = { articles: 'Article', blog: 'Blog' };

const langSuffix = new RegExp(`\\.(${langs.join('|')})$`);

export async function getPosts(kind: Kind): Promise<Post[]> {
  const entries = await getCollection(kind, ({ data }) => (import.meta.env.PROD ? !data.draft : true));

  // Group "<slug>.md" and "<slug>.<lang>.md" into one post.
  const groups = new Map<string, Variant[]>();
  for (const entry of entries) {
    const suffix = entry.id.match(langSuffix)?.[1] as Lang | undefined;
    const slug = entry.id.replace(langSuffix, '');
    const lang = entry.data.lang ?? suffix ?? defaultLang;
    groups.set(slug, [...(groups.get(slug) ?? []), { ...entry, id: slug, lang }]);
  }

  const posts = [...groups.values()].map((variants) => {
    variants.sort((a, b) => langs.indexOf(a.lang) - langs.indexOf(b.lang));
    const main = variants.find((v) => v.lang === defaultLang) ?? variants[0];
    return { ...main, variants };
  });
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** "EN · UK" for posts in more than one language, otherwise undefined. */
export const langBadge = (post: Post) =>
  post.variants.length > 1 ? post.variants.map((v) => langInfo[v.lang].short).join(' · ') : undefined;

export async function getAllPosts(): Promise<Post[]> {
  const [articles, blog] = await Promise.all([getPosts('articles'), getPosts('blog')]);
  return [...articles, ...blog].sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Prefix a site-relative path with the configured base, leaving absolute URLs alone. */
export function url(path = ''): string {
  if (/^(https?:|mailto:)/.test(path)) return path;
  return `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
}

export const postUrl = (post: Variant, lang?: Lang) =>
  url(`${post.collection}/${post.id}/`) + (lang ? `?lang=${lang}` : '');

// Sections open the one Articles page, filtered in place (same UI as its sidebar). The static
// /articles/category/<key>/ pages stay for search engines and readers without JavaScript.
export const categoryUrl = (key: Category) => url(`/articles/?section=${key}`);

/** The category of an article (blog posts have none). */
export function categoryOf(post: Variant) {
  if (post.collection !== 'articles') return undefined;
  const key = post.data.category;
  return { key, ...categories[key] };
}

/** Articles per page, in both views: tiles at /articles/(page/<n>/), list at /articles/list/(page/<n>/). */
export const ARTICLES_PER_PAGE = 6;
export const articlePageCount = (total: number) => Math.max(1, Math.ceil(total / ARTICLES_PER_PAGE));
/** Posts per page on a topic page (/tags/<tag>/), which has no pinned article. */
export const TAG_PER_PAGE = 5;
export const tagPageUrl = (slug: string, page: number) => (page <= 1 ? `/tags/${slug}/` : `/tags/${slug}/page/${page}/`);

export type ArticleView = 'tiles' | 'list';
export const articlePageUrl = (page: number, view: ArticleView = 'tiles') => {
  const base = view === 'list' ? '/articles/list/' : '/articles/';
  return page <= 1 ? base : `${base}page/${page}/`;
};

export function readingTime(body = ''): number {
  return Math.max(1, Math.round(body.split(/\s+/).filter(Boolean).length / 220));
}

export function formatDate(date: Date, locale = 'en-GB'): string {
  return date.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
}

export const slugifyTag = (tag: string) =>
  tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const repoBase = `https://github.com/${site.repo.owner}/${site.repo.name}`;

export const editUrl = (post: Post) => `${repoBase}/edit/${site.repo.branch}/${post.filePath}`;

export function discussUrl(post: Post): string {
  return `${repoBase}/issues/new?title=${encodeURIComponent(`Discussion: ${post.data.title}`)}`;
}

/** Posts count as "new" for this many days after their date (UI spec F). */
export const NEW_DAYS = 14;
