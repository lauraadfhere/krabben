import {AppwriteException, Query} from 'node-appwrite';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';
import {redirect} from 'next/navigation';
import {AdminBookManager} from '@/components/admin-book-manager';
import {SignOutButton} from '@/components/auth-form';
import {
  appwriteConfig,
  AppwriteConfigurationError,
  createAdminDatabases,
  getCurrentUser,
  storeAdminLabel
} from '@/lib/appwrite/server';
import type {BookDocument} from '@/lib/store/types';
import {routing} from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export default async function AdminBooksPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const [user, t] = await Promise.all([getCurrentUser(), getTranslations('Admin')]);
  if (!user) redirect(`/${locale}/admin/access`);

  if (!user.labels.includes(storeAdminLabel)) {
    return (
      <main className="portal-page">
        <section className="portal-panel">
          <h1>{t('accessDeniedTitle')}</h1>
          <p className="shelf-message">{t('accessDeniedBody')}</p>
        </section>
      </main>
    );
  }

  let books: BookDocument[];
  try {
    const result = await createAdminDatabases().listDocuments<BookDocument>(
      appwriteConfig.databaseId,
      appwriteConfig.booksCollectionId,
      [Query.orderDesc('$createdAt'), Query.limit(100)]
    );
    books = result.documents;
  } catch (error) {
    if (!(error instanceof AppwriteConfigurationError) &&
      !(error instanceof AppwriteException && (error.code === 401 || error.code === 404))) {
      throw error;
    }
    return (
      <main className="portal-page">
        <section className="portal-panel">
          <h1>{t('setupTitle')}</h1>
          <p className="shelf-message">{t('setupBody')}</p>
          <code className="setup-command">npm run appwrite:setup</code>
        </section>
      </main>
    );
  }

  return (
    <main className="portal-page dashboard-page admin-dashboard-page admin-book-pages">
      <header className="portal-header admin-topbar">
        <Link className="portal-brand-logo admin-brand-logo" href={`/${locale}`} aria-label="Krabben Books">
          <Image
            src="/krabben-books-horizontal.png"
            alt="Krabben Books"
            width={7880}
            height={1865}
            sizes="(max-width: 760px) 155px, 180px"
          />
        </Link>
        <nav className="admin-topbar-nav" aria-label={t('dashboardNavigation')}>
          <Link href={`/${locale}/admin`}>{t('backToAdmin')}</Link>
          <Link href={`/${locale}/admin/settings`}>{t('settings')}</Link>
        </nav>
        <div className="portal-header-actions">
          <SignOutButton label={t('signOut')} iconOnly />
        </div>
      </header>
      <AdminBookManager
        locale={locale}
        books={books}
        appwrite={{
          endpoint: appwriteConfig.endpoint,
          projectId: appwriteConfig.projectId,
          bookCoversBucketId: appwriteConfig.bookCoversBucketId
        }}
        labels={{
          inventory: t('inventory'),
          addBook: t('addBook'),
          totalInventory: t('totalInventory'),
          backToAdmin: t('backToAdmin'),
          noBooks: t('noBooks'),
          ebooks: t('ebooks'),
          paperbacks: t('paperbacks'),
          notebooks: t('notebooks'),
          editBook: t('editBook'),
          draft: t('draft'),
          published: t('published'),
          book: t('book'),
          notebook: t('notebook'),
          ebook: t('ebook'),
          paperback: t('paperback')
        }}
      />
    </main>
  );
}
