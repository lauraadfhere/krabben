import {getTranslations, setRequestLocale} from 'next-intl/server';
import Image from 'next/image';
import Link from 'next/link';
import {redirect} from 'next/navigation';
import {MediaLibrary} from '@/components/media-library';
import {SignOutButton} from '@/components/auth-form';
import {getCurrentUser, storeAdminLabel} from '@/lib/appwrite/server';
import {routing} from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export default async function AdminMediaPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);

  const [user, t] = await Promise.all([
    getCurrentUser(),
    getTranslations('Media')
  ]);
  if (!user) redirect(`/${locale}/admin/access`);

  if (!user.labels.includes(storeAdminLabel)) {
    return (
      <main className="portal-page">
        <header className="portal-header">
          <Link className="portal-brand" href={`/${locale}`}>Krabben Books</Link>
          <SignOutButton label={t('signOut')} />
        </header>
        <section className="portal-panel">
          <h1>{t('accessDenied')}</h1>
          <p className="shelf-message">{t('accessDeniedBody')}</p>
        </section>
      </main>
    );
  }

  return (
    <main className="portal-page dashboard-page">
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
          <Link className="portal-back-link" href={`/${locale}`}>{t('backToStore')}</Link>
          <SignOutButton label={t('signOut')} />
        </div>
      </header>
      <section className="dashboard-intro">
        <p className="portal-eyebrow">{t('eyebrow')}</p>
        <h1>{t('title')}</h1>
        <p className="shelf-message">{t('description')}</p>
      </section>
      <MediaLibrary labels={{
        upload: t('upload'),
        uploading: t('uploading'),
        remove: t('remove'),
        removing: t('removing'),
        empty: t('empty'),
        loading: t('loading'),
        loadMore: t('loadMore'),
        error: t('error'),
        uploaded: t('uploaded'),
        fileSize: t('fileSize'),
        fileLabel: t('library')
      }} />
    </main>
  );
}
