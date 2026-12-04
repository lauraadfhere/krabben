import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {BookShelf} from '@/components/book-shelf';
import {StoreHeader} from '@/components/store-header';
import {routing} from '@/i18n/routing';
import {appwriteConfig} from '@/lib/appwrite/server';
import {createPageMetadata} from '@/lib/seo';

type SearchPageProps = {
  params: Promise<{locale: string}>;
  searchParams: Promise<{q?: string; format?: string; category?: string}>;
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

export default async function SearchPage({params, searchParams}: SearchPageProps) {
  const [{locale}, query] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);

  const [searchT, booksT] = await Promise.all([
    getTranslations('Search'),
    getTranslations('Books')
  ]);
  const formatFilter = query.format === 'ebook' || query.format === 'paperback'
    ? query.format
    : '';
  const categories = [
    'books',
    'ebooks',
    'notebook',
    'notebooks',
    'coloring',
    'coloring-books',
    'practical-books',
    'activity-books'
  ];
  const requestedCategory = query.category ?? '';
  const categoryFilter = categories.includes(requestedCategory)
    ? requestedCategory
    : '';

  return (
    <>
      <StoreHeader locale={locale} />
      <main className="page-width search-page">
        <header className="search-page-heading">
          <h1>{searchT('title')}</h1>
          <p>{searchT('description')}</p>
        </header>
        <BookShelf
          locale={locale}
          searchable
          initialQuery={(query.q ?? '').trim().slice(0, 100)}
          formatFilter={formatFilter}
          categoryFilter={categoryFilter}
          appwrite={{
            endpoint: appwriteConfig.endpoint,
            projectId: appwriteConfig.projectId,
            bookCoversBucketId: appwriteConfig.bookCoversBucketId
          }}
          labels={{
            title: booksT('title'),
            loading: booksT('loading'),
            unavailable: booksT('unavailable'),
            empty: booksT('empty'),
            ebook: booksT('ebook'),
            paperback: booksT('paperback'),
            notebook: booksT('notebook'),
            stock: booksT('stock'),
            searchPlaceholder: booksT('searchPlaceholder'),
            searchSubmit: booksT('searchSubmit'),
            allFormats: booksT('allFormats'),
            allCategories: booksT('allCategories'),
            notebookCategory: booksT('notebookCategory'),
            coloringCategory: booksT('coloringCategory'),
            booksCategory: booksT('booksCategory'),
            practicalCategory: booksT('practicalCategory'),
            activitiesCategory: booksT('activitiesCategory'),
            noResults: booksT('noResults'),
            addToCart: booksT('addToCart'),
            addedToCart: booksT('addedToCart'),
            demoPreview: booksT('demoPreview'),
            previewOnly: booksT('previewOnly'),
            pricePending: booksT('pricePending'),
            retailerOptions: booksT('retailerOptions')
          }}
        />
      </main>
    </>
  );
}
