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

type Place = NonNullable<Post['data']['place']>;

// ISO 3166-2 codes for German states, so `region: Baden-Württemberg` yields geo.region DE-BW.
const germanStates: Record<string, string> = {
  'baden-württemberg': 'BW', bayern: 'BY', bavaria: 'BY', berlin: 'BE', brandenburg: 'BB', bremen: 'HB',
  hamburg: 'HH', hessen: 'HE', hesse: 'HE', 'mecklenburg-vorpommern': 'MV', niedersachsen: 'NI',
  'lower saxony': 'NI', 'nordrhein-westfalen': 'NW', 'north rhine-westphalia': 'NW', 'rheinland-pfalz': 'RP',
  'rhineland-palatinate': 'RP', saarland: 'SL', sachsen: 'SN', saxony: 'SN', 'sachsen-anhalt': 'ST',
  'saxony-anhalt': 'ST', 'schleswig-holstein': 'SH', thüringen: 'TH', thuringia: 'TH',
};

export function regionCode(place: Place): string | undefined {
  if (place.regionCode) return place.regionCode;
  const state = place.region && germanStates[place.region.toLowerCase()];
  return state && /^(de|deu|germany|deutschland)$/i.test(place.country ?? '') ? `DE-${state}` : undefined;
}

export function placeLd(place: Place) {
  return {
    '@type': 'Place',
    name: place.name,
    ...(place.description && { description: place.description }),
    address: {
      '@type': 'PostalAddress',
      ...(place.street && { streetAddress: place.street }),
      ...(place.postalCode && { postalCode: place.postalCode }),
      ...(place.locality && { addressLocality: place.locality }),
      ...(place.region && { addressRegion: place.region }),
      ...(place.country && { addressCountry: place.country }),
    },
    ...(place.lat !== undefined &&
      place.lon !== undefined && {
        geo: { '@type': 'GeoCoordinates', latitude: place.lat, longitude: place.lon },
      }),
  };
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
      keywords: [...new Set([...(post.data.keywords ?? []), ...tags])].join(', '),
      ...(category && { articleSection: category.title }),
      inLanguage: post.lang,
      ...(post.data.place && { contentLocation: placeLd(post.data.place) }),
      // Other language versions of the same post.
      ...(post.variants.length > 1 && {
        workTranslation: post.variants
          .filter((v) => v.lang !== post.lang)
          .map((v) => ({
            '@type': 'BlogPosting',
            headline: v.data.title,
            description: v.data.description,
            inLanguage: v.lang,
            url: `${pageUrl}?lang=${v.lang}`,
          })),
      }),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.item })),
    },
  ];
}
