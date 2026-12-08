import type {Metadata} from 'next';
import {redirect} from 'next/navigation';
import {getTranslations} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {createPageMetadata} from '@/lib/seo';

type SearchPageProps = {
  params: Promise<{locale: string}>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const instant = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export async function generateMetadata({
  params
}: SearchPageProps): Promise<Metadata> {
  const {locale} = await params;
  const [searchT, homeT] = await Promise.all([
    getTranslations({locale, namespace: 'Search'}),
    getTranslations({locale, namespace: 'HomePage'})
  ]);
  return createPageMetadata({
    locale,
    path: '/search',
    title: searchT('title'),
    description: searchT('description'),
    keywords: [
      homeT('ebooks'),
      homeT('paperbacks'),
      homeT('notebooks'),
      searchT('title')
    ]
  });
}

const passthroughParams = new Set([
  'q', 'type', 'format', 'category', 'language', 'publisher', 'author',
  'interior', 'binding', 'level', 'age', 'sort', 'page'
]);

// The catalog browser supersedes this page: it offers the same query,
// format and category filters plus facets, sorting and grid/list views.
export default async function SearchPage({params, searchParams}: SearchPageProps) {
  const [{locale}, query] = await Promise.all([params, searchParams]);
  const target = new URLSearchParams();
  for (const key of passthroughParams) {
    const value = query[key as keyof typeof query];
    if (typeof value === 'string' && value.trim()) target.set(key, value.trim().slice(0, 120));
  }
  const suffix = target.size ? `?${target.toString()}` : '';
  redirect(`/${locale}/catalog${suffix}`);
}
