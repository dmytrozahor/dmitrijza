// schema.org structured data (JSON-LD) for search engines.
import { categories, site } from '../site.config';
import { categoryOf, kindLabel, url, type Post } from './posts';

const abs = (path: string, base: URL | undefined) => new URL(url(path), base).href;

export const ogImagePath = (post: Post) => `/og/${post.collection}/${post.id}.png`;

export function person(base: URL | undefined) {
  return {
    '@type': 'Person',
    '@id': `${abs('/', base)}#person`,
    name: site.name,
    url: abs('/about/', base),
    jobTitle: site.role,
    worksFor: { '@type': 'Organization', name: site.company.name, url: site.company.url },
    image: abs(site.portrait || site.avatar, base),
    sameAs: [`https://github.com/${site.handle}`],
  };
}

export function websiteLd(base: URL | undefined) {
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${abs('/', base)}#website`,
      name: site.name,
      url: abs('/', base),
      description: site.description,
      inLanguage: 'en',
      author: { '@id': `${abs('/', base)}#person` },
    },
    { '@context': 'https://schema.org', ...person(base) },
  ];
}

export function postLd(post: Post, base: URL | undefined) {
  const { title, description, date, updated, tags } = post.data;
  const pageUrl = abs(`/${post.collection}/${post.id}/`, base);
  const category = categoryOf(post);

  const crumbs: { name: string; item: string }[] = [
    { name: 'Home', item: abs('/', base) },
    { name: post.collection === 'articles' ? 'Articles' : kindLabel[post.collection], item: abs(`/${post.collection}/`, base) },
  ];
  if (category) crumbs.push({ name: categories[category.key].title, item: abs(`/articles/category/${category.key}/`, base) });
  crumbs.push({ name: title, item: pageUrl });

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: title,
      description,
      datePublished: date.toISOString(),
      dateModified: (updated ?? date).toISOString(),
      author: person(base),
      publisher: { '@id': `${abs('/', base)}#person` },
      image: abs(ogImagePath(post), base),
      mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
      url: pageUrl,
      keywords: tags.join(', '),
      ...(category && { articleSection: category.title }),
      inLanguage: post.lang,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.item })),
    },
  ];
}
