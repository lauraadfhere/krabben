import type {Metadata} from 'next';
import {routing} from '@/i18n/routing';

export const SITE_URL = new URL(process.env.SITE_URL ?? 'https://krabben.co.uk').origin;

const openGraphLocales: Record<string, string> = {
  en: 'en_GB',
  fr: 'fr_FR',
  ar: 'ar'
};

type PageMetadataInput = {
  locale: string;
  path: string;
  title: string;
  description: string;
  keywords: string[];
  index?: boolean;
};

export function createPageMetadata({
  locale,
  path,
  title,
  description,
  keywords,
  index = true
}: PageMetadataInput): Metadata {
  const localizedPath = `/${locale}${path}`;
  const languages = Object.fromEntries(routing.locales.map((supportedLocale) => [
    supportedLocale,
    `${SITE_URL}/${supportedLocale}${path}`
  ]));
  const fullTitle = `${title} | Krabben Books`;

  return {
    title: {absolute: fullTitle},
    description,
    keywords,
    alternates: {
      canonical: localizedPath,
      languages
    },
    openGraph: {
      title: fullTitle,
      description,
      url: localizedPath,
      siteName: 'Krabben Books',
      locale: openGraphLocales[locale] ?? locale,
      type: 'website',
      images: ['/krabben-books-horizontal.png']
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: ['/krabben-books-horizontal.png']
    },
    robots: {
      index,
      follow: true
    }
  };
}
