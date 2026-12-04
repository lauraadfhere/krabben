import {getTranslations, setRequestLocale} from 'next-intl/server';
import {redirect} from 'next/navigation';
import {AdminSettings} from '@/components/admin-settings';
import {SignOutButton} from '@/components/auth-form';
import {getCurrentUser, storeAdminLabel} from '@/lib/appwrite/server';
import {routing} from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export default async function AdminSettingsPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);

  const [user, t] = await Promise.all([
    getCurrentUser(),
    getTranslations('Admin')
  ]);
  if (!user) redirect(`/${locale}/admin/access`);

  if (!user.labels.includes(storeAdminLabel)) {
    return (
      <main className="portal-page">
        <header className="portal-header">
          <a className="portal-brand" href={`/${locale}`}>Krabben Books</a>
          <SignOutButton label={t('signOut')} />
        </header>
        <section className="portal-panel">
          <h1>{t('accessDeniedTitle')}</h1>
          <p className="shelf-message">{t('accessDeniedBody')}</p>
        </section>
      </main>
    );
  }

  return (
    <AdminSettings
      locale={locale}
      messages={{
        dashboardNavigation: t('dashboardNavigation'),
        dashboard: t('dashboard'),
        mediaLibrary: t('mediaLibrary'),
        settings: t('settings'),
        backToStore: t('backToStore'),
        signOut: t('signOut'),
        settingsTitle: t('settingsTitle'),
        settingsDescription: t('settingsDescription'),
        faviconTitle: t('faviconTitle'),
        faviconHint: t('faviconHint'),
        faviconPreview: t('faviconPreview'),
        faviconUpload: t('faviconUpload'),
        faviconUploading: t('faviconUploading'),
        faviconSave: t('faviconSave'),
        faviconSaving: t('faviconSaving'),
        faviconUseDefault: t('faviconUseDefault'),
        faviconSaved: t('faviconSaved'),
        faviconLoading: t('faviconLoading'),
        faviconError: t('faviconError'),
        fileError: t('fileError')
      }}
    />
  );
}
