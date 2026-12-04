import type {Metadata} from 'next';
import {AppwriteException} from 'node-appwrite';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {BookPreview} from '@/components/book-preview';
import {StoreHeader} from '@/components/store-header';
import {
  AppwriteConfigurationError,
  appwriteConfig,
  createAdminDatabases
} from '@/lib/appwrite/server';
import {demoBooks} from '@/lib/store/demo-books';
import type {BookDocument} from '@/lib/store/types';
import {createPageMetadata} from '@/lib/seo';

type BookPageProps = {
  params: Promise<{locale: string; bookId: string}>;
};

export async function generateMetadata({params}: BookPageProps): Promise<Metadata> {
  const {locale, bookId} = await params;
  const t = await getTranslations({locale, namespace: 'BookPreview'});
  let book: Pick<BookDocument, 'title' | 'author' | 'description'> | null = null;
  let isDemo = false;

  try {
    const result = await createAdminDatabases().getDocument<BookDocument>(
      appwriteConfig.databaseId,
      appwriteConfig.booksCollectionId,
      bookId
    );
    if (result.status === 'published') {
      book = {title: result.title, author: result.author, description: result.description};
    }
  } catch (error) {
    if (error instanceof AppwriteConfigurationError) {
      if (process.env.NODE_ENV === 'development') {
        const demoBook = demoBooks.find((item) => item.$id === bookId);
        if (demoBook) {
          book = {title: demoBook.title, author: demoBook.author, description: demoBook.description};
          isDemo = true;
        }
      } else {
        console.error('Book metadata is unavailable because Appwrite is not configured.', error);
      }
    } else if (error instanceof AppwriteException) {
      if (error.code !== 404) {
        console.error('Book metadata could not be loaded from Appwrite.', error);
      }
    } else {
      throw error;
    }
  }

  const title = book?.title ?? t('notFound');
  const description = book
    ? `${book.description.slice(0, 130)}${book.description.length > 130 ? '…' : ''}`
    : t('notFound');

  return createPageMetadata({
    locale,
    path: `/books/${encodeURIComponent(bookId)}`,
    title,
    description,
    keywords: book ? [book.title, book.author, 'Krabben Books'] : ['Krabben Books'],
    index: book !== null && !isDemo
  });
}

export default async function BookPage({params}: BookPageProps) {
  const {locale, bookId} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('BookPreview');

  return (
    <>
      <StoreHeader locale={locale} />
      <BookPreview
        key={bookId}
        bookId={bookId}
        locale={locale}
        appwrite={{
          endpoint: appwriteConfig.endpoint,
          projectId: appwriteConfig.projectId,
          bookCoversBucketId: appwriteConfig.bookCoversBucketId
        }}
        labels={{
          loading: t('loading'),
          unavailable: t('unavailable'),
          notFound: t('notFound'),
          breadcrumb: t('breadcrumb'),
          home: t('home'),
          browse: t('browse'),
          bookDetails: t('bookDetails'),
          about: t('about'),
          author: t('author'),
          isbn: t('isbn'),
          pageCount: t('pageCount'),
          pageCountValue: t('pageCountValue', {count: '__COUNT__'}),
          format: t('format'),
          categories: t('categories'),
          price: t('price'),
          stock: t('stock'),
          ebook: t('ebook'),
          paperback: t('paperback'),
          addToCart: t('addToCart'),
          addedToCart: t('addedToCart'),
          saveForLater: t('saveForLater'),
          removeFromSaved: t('removeFromSaved'),
          previewOnly: t('previewOnly'),
          demoPreview: t('demoPreview'),
          pricePending: t('pricePending'),
          coverImage: t('coverImage'),
          galleryImage: t('galleryImage'),
          openImage: t('openImage'),
          closeImageViewer: t('closeImageViewer'),
          previousImage: t('previousImage'),
          nextImage: t('nextImage'),
          imageCount: t('imageCount', {current: '__CURRENT__', total: '__TOTAL__'}),
          buyFrom: t('buyFrom'),
          buyAt: t('buyAt'),
          retailerPriceVaries: t('retailerPriceVaries'),
          reviewTab: t('reviewTab'),
          reviews: t('reviews'),
          reviewCount: t('reviewCount', {count: '__COUNT__'}),
          rating: t('rating'),
          noReviews: t('noReviews'),
          reviewsUnavailable: t('reviewsUnavailable'),
          reviewTitle: t('reviewTitle'),
          reviewName: t('reviewName'),
          reviewBody: t('reviewBody'),
          submitReview: t('submitReview'),
          submittingReview: t('submittingReview'),
          reviewPending: t('reviewPending'),
          reviewTextHint: t('reviewTextHint'),
          reviewDemo: t('reviewDemo'),
          reviewError: t('reviewError'),
          reviewDuplicate: t('reviewDuplicate'),
          reviewValidation: t('reviewValidation'),
          bookGroups: t('bookGroups'),
          bundle: t('bundle'),
          series: t('series'),
          groupsUnavailable: t('groupsUnavailable'),
          similarBooks: t('similarBooks'),
          notebooks: t('notebooks'),
          bookVideo: t('bookVideo')
        }}
      />
    </>
  );
}
