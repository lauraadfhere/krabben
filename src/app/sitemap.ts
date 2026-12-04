import type {MetadataRoute} from 'next';
import {routing} from '@/i18n/routing';
import {SITE_URL} from '@/lib/seo';

const publicPaths = [
  {path: '', priority: 1, changeFrequency: 'weekly' as const},
  {path: '/search', priority: 0.7, changeFrequency: 'weekly' as const},
  {path: '/notebooks', priority: 0.8, changeFrequency: 'weekly' as const},
  {path: '/privacy', priority: 0.2, changeFrequency: 'yearly' as const},
  {path: '/terms', priority: 0.2, changeFrequency: 'yearly' as const},
  {path: '/shipping-returns', priority: 0.3, changeFrequency: 'monthly' as const}
];

export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.flatMap(({path, priority, changeFrequency}) =>
    routing.locales.map((locale) => ({
      url: `${SITE_URL}/${locale}${path}`,
      changeFrequency,
      priority,
      alternates: {
        languages: Object.fromEntries(routing.locales.map((alternateLocale) => [
          alternateLocale,
          `${SITE_URL}/${alternateLocale}${path}`
        ]))
      }
    }))
  );
}
