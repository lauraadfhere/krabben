import {getTranslations, setRequestLocale} from 'next-intl/server';
import {redirect} from 'next/navigation';
import {Suspense} from 'react';
import {AccountDashboard} from '@/components/account-dashboard';
import {getCurrentUser, storeAdminLabel} from '@/lib/appwrite/server';
import {normalizeCloudinaryImageUrl} from '@/lib/store/types';
import {routing} from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

async function AccountContent({locale}: {locale: string}) {
  const t = await getTranslations('Account');
  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/account/access`);

  const messages = {
    account: t('account'),
    greeting: t('greeting'),
    profile: t('profile'),
    displayName: t('displayName'),
    email: t('email'),
    saveProfile: t('saveProfile'),
    savingProfile: t('savingProfile'),
    profileSaved: t('profileSaved'),
    profileError: t('profileError'),
    profileNameInvalid: t('profileNameInvalid'),
    profileAvatar: t('profileAvatar'),
    changeAvatar: t('changeAvatar'),
    uploadingAvatar: t('uploadingAvatar'),
    avatarSaved: t('avatarSaved'),
    avatarError: t('avatarError'),
    avatarFileInvalid: t('avatarFileInvalid'),
    orders: t('orders'),
    noOrders: t('noOrders'),
    loading: t('loading'),
    unavailable: t('unavailable'),
    order: t('order'),
    signOut: t('signOut'),
    backToStore: t('backToStore'),
    download: t('download'),
    read: t('read'),
    savedBooks: t('savedBooks'),
    savedBooksEmpty: t('savedBooksEmpty'),
    viewSavedBook: t('viewSavedBook'),
    removeSavedBook: t('removeSavedBook'),
    adminDashboard: t('adminDashboard')
  };

  return (
    <AccountDashboard
      locale={locale}
      userName={user.name || user.email}
      userEmail={user.email}
      isAdmin={user.labels.includes(storeAdminLabel)}
      profileAvatarUrl={normalizeCloudinaryImageUrl(
        'profileAvatarUrl' in user.prefs ? user.prefs.profileAvatarUrl : ''
      ) ?? ''}
      messages={messages}
    />
  );
}

export default async function AccountPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Account');

  return (
    <Suspense fallback={<main className="portal-page"><p className="shelf-message">{t('loading')}</p></main>}>
      <AccountContent locale={locale} />
    </Suspense>
  );
}
