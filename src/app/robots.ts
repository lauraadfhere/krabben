import type {MetadataRoute} from 'next';
import {routing} from '@/i18n/routing';
import {SITE_URL} from '@/lib/seo';

const privatePaths = ['admin', 'account', 'cart', 'checkout', 'link-unavailable'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        '/go/',
        ...routing.locales.flatMap((locale) => privatePaths.map((path) => `/${locale}/${path}`))
      ]
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: new URL(SITE_URL).host
  };
}
