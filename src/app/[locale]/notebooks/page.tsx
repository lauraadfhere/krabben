import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {BookShelf} from '@/components/book-shelf';
import {NotebookHero} from '@/components/notebook-hero';
import {StoreHeader} from '@/components/store-header';
import {routing} from '@/i18n/routing';
import {appwriteConfig} from '@/lib/appwrite/server';
import {createPageMetadata} from '@/lib/seo';

type NotebooksPageProps = {
  params: Promise<{locale: string}>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export async function generateMetadata({params}: NotebooksPageProps): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Notebooks'});
  return createPageMetadata({
    locale,
    path: '/notebooks',
    title: t('metaTitle'),
    description: t('metaDescription'),
    keywords: [t('metaTitle'), t('keywordOne'), t('keywordTwo'), t('keywordThree')]
  });
}

export default async function NotebooksPage({params}: NotebooksPageProps) {
  const {locale} = await params;
  setRequestLocale(locale);
  const [t, booksT] = await Promise.all([
    getTranslations('Notebooks'),
    getTranslations('Books')
  ]);

  return (
    <>
      <StoreHeader locale={locale} surface="paper" />
      <NotebookHero
        locale={locale}
        appwrite={{
          endpoint: appwriteConfig.endpoint,
          projectId: appwriteConfig.projectId,
          bookCoversBucketId: appwriteConfig.bookCoversBucketId
        }}
        labels={{
          titleBefore: t('titleBefore'),
          titleHighlight: t('titleHighlight'),
          description: t('description'),
          browse: t('browse'),
          coverOne: t('coverOne'),
          coverTwo: t('coverTwo'),
          coverThree: t('coverThree')
        }}
      />
      <main className="page-width notebooks-page" id="notebook-collection">
        <BookShelf
          locale={locale}
          categoryFilter="notebooks"
          appwrite={{
            endpoint: appwriteConfig.endpoint,
            projectId: appwriteConfig.projectId,
            bookCoversBucketId: appwriteConfig.bookCoversBucketId
          }}
          labels={{
            title: t('collectionTitle'),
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
            noResults: t('noResults'),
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
