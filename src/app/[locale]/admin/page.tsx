import {AppwriteException, Query} from 'node-appwrite';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import Link from 'next/link';
import {Suspense} from 'react';
import {redirect} from 'next/navigation';
import {AdminDashboard} from '@/components/admin-dashboard';
import {SignOutButton} from '@/components/auth-form';
import {Loader} from '@/components/loader';
import {
  appwriteConfig,
  AppwriteConfigurationError,
  createAdminDatabases,
  getCurrentUser,
  storeAdminLabel
} from '@/lib/appwrite/server';
import type {
  BookDocument,
  BookGroupDocument,
  BookReviewDocument,
  OrderDocument
} from '@/lib/store/types';
import {routing} from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

function DashboardLoading({label}: {label: string}) {
  return (
    <main className="portal-page admin-loading-page">
      <Loader size={56} label={label} />
      <p className="shelf-message">{label}</p>
    </main>
  );
}

async function AdminContent({locale}: {locale: string}) {
  const t = await getTranslations('Admin');
  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/admin/access`);

  if (!user.labels.includes(storeAdminLabel)) {
    return (
      <main className="portal-page">
        <header className="portal-header">
          <Link className="portal-brand" href={`/${locale}`}>Krabben Books</Link>
          <SignOutButton label={t('signOut')} />
        </header>
        <section className="portal-panel">
          <h1>{t('accessDeniedTitle')}</h1>
          <p className="shelf-message">{t('accessDeniedBody')}</p>
        </section>
      </main>
    );
  }

  let books: BookDocument[];
  let groups: BookGroupDocument[];
  let reviews: BookReviewDocument[];
  let orders: OrderDocument[];
  try {
    const databases = createAdminDatabases();
    const [bookResult, orderResult, groupResult, reviewResult] = await Promise.all([
      databases.listDocuments<BookDocument>(
        appwriteConfig.databaseId,
        appwriteConfig.booksCollectionId,
        [Query.orderDesc('$createdAt'), Query.limit(100)]
      ),
      databases.listDocuments<OrderDocument>(
        appwriteConfig.databaseId,
        appwriteConfig.ordersCollectionId,
        [Query.orderDesc('$createdAt'), Query.limit(100)]
      ),
      databases.listDocuments<BookGroupDocument>(
        appwriteConfig.databaseId,
        appwriteConfig.bookGroupsCollectionId,
        [Query.orderDesc('$createdAt'), Query.limit(100)]
      ),
      databases.listDocuments<BookReviewDocument>(
        appwriteConfig.databaseId,
        appwriteConfig.bookReviewsCollectionId,
        [Query.orderDesc('$createdAt'), Query.limit(100)]
      )
    ]);
    books = bookResult.documents;
    orders = orderResult.documents;
    groups = groupResult.documents;
    reviews = reviewResult.documents;
  } catch (error) {
    if (error instanceof AppwriteConfigurationError ||
        error instanceof AppwriteException && (error.code === 401 || error.code === 404)) {
      return (
        <main className="portal-page">
          <header className="portal-header">
            <Link className="portal-brand" href={`/${locale}`}>Krabben Books</Link>
            <SignOutButton label={t('signOut')} />
          </header>
          <section className="portal-panel">
            <h1>{t('setupTitle')}</h1>
            <p className="shelf-message">{t('setupBody')}</p>
            <code className="setup-command">npm run appwrite:setup</code>
          </section>
        </main>
      );
    }
    throw error;
  }

  const messages = {
    title: t('title'),
    dashboardNavigation: t('dashboardNavigation'),
    greeting: t('greeting', {name: '__NAME__'}),
    signOut: t('signOut'),
    backToStore: t('backToStore'),
    mediaLibrary: t('mediaLibrary'),
    settings: t('settings'),
    search: t('search'),
    closeSearch: t('closeSearch'),
    searchLabel: t('searchLabel'),
    searchPlaceholder: t('searchPlaceholder'),
    searchHint: t('searchHint'),
    searchNoResults: t('searchNoResults'),
    inventory: t('inventory'),
    orders: t('orders'),
    reviews: t('reviews'),
    bookGroups: t('bookGroups'),
    socialLinks: t('socialLinks'),
    socialLinksHint: t('socialLinksHint'),
    youtubeUrl: t('youtubeUrl'),
    linkedinUrl: t('linkedinUrl'),
    saveSocialLinks: t('saveSocialLinks'),
    loadingSocialLinks: t('loadingSocialLinks'),
    savingSocialLinks: t('savingSocialLinks'),
    socialLinksSaved: t('socialLinksSaved'),
    socialLinksError: t('socialLinksError'),
    addBook: t('addBook'),
    bookTitle: t('bookTitle'),
    author: t('author'),
    format: t('format'),
    bookType: t('bookType'),
    book: t('book'),
    notebook: t('notebook'),
    coloringBook: t('coloringBook'),
    practicalBook: t('practicalBook'),
    activityBook: t('activityBook'),
    other: t('other'),
    ebook: t('ebook'),
    paperback: t('paperback'),
    description: t('description'),
    price: t('price'),
    retailerPriceManaged: t('retailerPriceManaged'),
    retailerPriceHint: t('retailerPriceHint'),
    isbn: t('isbn'),
    pageCount: t('pageCount'),
    language: t('language'),
    categories: t('categories'),
    stock: t('stock'),
    cover: t('cover'),
    collectionCoverHint: t('collectionCoverHint'),
    videoUrl: t('videoUrl'),
    videoUrlHint: t('videoUrlHint'),
    editBook: t('editBook'),
    bookUpdated: t('bookUpdated'),
    galleryImages: t('galleryImages'),
    galleryImagesHint: t('galleryImagesHint'),
    galleryLimit: t('galleryLimit'),
    galleryImagesAdded: t('galleryImagesAdded'),
    uploadingGallery: t('uploadingGallery'),
    ebookFile: t('ebookFile'),
    publishing: t('publishing'),
    draft: t('draft'),
    published: t('published'),
    featured: t('featured'),
    saveBook: t('saveBook'),
    savingBook: t('savingBook'),
    noBooks: t('noBooks'),
    noOrders: t('noOrders'),
    customer: t('customer'),
    total: t('total'),
    status: t('status'),
    tryAgain: t('tryAgain'),
    fileError: t('fileError'),
    bookAdded: t('bookAdded'),
    publishedSummary: t('publishedSummary'),
    pendingSummary: t('pendingSummary'),
    totalInventory: t('totalInventory'),
    retailerOptions: t('retailerOptions'),
    retailerOptionsHint: t('retailerOptionsHint'),
    createGroup: t('createGroup'),
    groupName: t('groupName'),
    groupKind: t('groupKind'),
    bundle: t('bundle'),
    series: t('series'),
    groupDescription: t('groupDescription'),
    groupBooks: t('groupBooks'),
    groupCreated: t('groupCreated'),
    noGroups: t('noGroups'),
    createGroupButton: t('createGroupButton'),
    savingGroup: t('savingGroup'),
    reviewModeration: t('reviewModeration'),
    noReviews: t('noReviews'),
    approveReview: t('approveReview'),
    rejectReview: t('rejectReview'),
    reviewPending: t('reviewPending'),
    reviewApproved: t('reviewApproved'),
    reviewRejected: t('reviewRejected'),
  };

  return (
    <AdminDashboard
      locale={locale}
      appwrite={{
        endpoint: appwriteConfig.endpoint,
        projectId: appwriteConfig.projectId,
        bookCoversBucketId: appwriteConfig.bookCoversBucketId
      }}
      userName={user.name || user.email}
      books={books}
      groups={groups}
      reviews={reviews}
      orders={orders}
      messages={messages}
    />
  );
}

export default async function AdminPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Admin');

  return (
    <Suspense fallback={<DashboardLoading label={t('loading')} />}>
      <AdminContent locale={locale} />
    </Suspense>
  );
}
