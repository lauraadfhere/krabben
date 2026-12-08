import type {MetadataRoute} from 'next';
import {routing} from '@/i18n/routing';
import {getCatalogSnapshot} from '@/lib/catalog/repository';
import {SITE_URL} from '@/lib/seo';

type Entry = {
  path: string;
  priority: number;
  changeFrequency: NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>;
  lastModified?: string;
};

const staticPaths: Entry[] = [
  {path: '', priority: 1, changeFrequency: 'daily'},
  {path: '/catalog', priority: 0.9, changeFrequency: 'daily'},
  {path: '/ebooks', priority: 0.8, changeFrequency: 'weekly'},
  {path: '/audiobooks', priority: 0.7, changeFrequency: 'weekly'},
  {path: '/notebooks', priority: 0.8, changeFrequency: 'weekly'},
  {path: '/journals', priority: 0.7, changeFrequency: 'weekly'},
  {path: '/workbooks', priority: 0.7, changeFrequency: 'weekly'},
  {path: '/categories', priority: 0.7, changeFrequency: 'weekly'},
  {path: '/authors', priority: 0.6, changeFrequency: 'weekly'},
  {path: '/publishers', priority: 0.6, changeFrequency: 'weekly'},
  {path: '/collections', priority: 0.7, changeFrequency: 'weekly'},
  {path: '/guides', priority: 0.7, changeFrequency: 'weekly'},
  {path: '/newsletter', priority: 0.3, changeFrequency: 'yearly'},
  {path: '/about', priority: 0.4, changeFrequency: 'monthly'},
  {path: '/contact', priority: 0.3, changeFrequency: 'yearly'},
  {path: '/affiliate-disclosure', priority: 0.3, changeFrequency: 'yearly'},
  {path: '/privacy', priority: 0.2, changeFrequency: 'yearly'},
  {path: '/terms', priority: 0.2, changeFrequency: 'yearly'},
  {path: '/shipping-returns', priority: 0.3, changeFrequency: 'monthly'}
];

/** Only published, public records are listed. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const snapshot = await getCatalogSnapshot();
  const dynamic: Entry[] = snapshot.status === 'ok' ? [
    ...snapshot.products.map((product) => ({
      path: `/books/${encodeURIComponent(product.id)}`, priority: 0.8, changeFrequency: 'weekly' as const, lastModified: product.updatedAt
    })),
    ...snapshot.categories.map((item) => ({path: `/categories/${item.slug}`, priority: 0.6, changeFrequency: 'weekly' as const, lastModified: item.updatedAt})),
    ...snapshot.authors.map((item) => ({path: `/authors/${item.slug}`, priority: 0.5, changeFrequency: 'monthly' as const, lastModified: item.updatedAt})),
    ...snapshot.publishers.map((item) => ({path: `/publishers/${item.slug}`, priority: 0.5, changeFrequency: 'monthly' as const, lastModified: item.updatedAt})),
    ...snapshot.collections.map((item) => ({path: `/collections/${item.slug}`, priority: 0.6, changeFrequency: 'weekly' as const, lastModified: item.updatedAt})),
    ...snapshot.guides.map((item) => ({path: `/guides/${item.slug}`, priority: 0.6, changeFrequency: 'monthly' as const, lastModified: item.updatedAt}))
  ] : [];

  return [...staticPaths, ...dynamic].flatMap(({path, priority, changeFrequency, lastModified}) =>
    routing.locales.map((locale) => ({
      url: `${SITE_URL}/${locale}${path}`,
      changeFrequency,
      priority,
      ...(lastModified ? {lastModified} : {}),
      alternates: {
        languages: Object.fromEntries(routing.locales.map((alternateLocale) => [
          alternateLocale,
          `${SITE_URL}/${alternateLocale}${path}`
        ]))
      }
    }))
  );
}
