import Image from 'next/image';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import Link from 'next/link';
import {AuthForm, type AuthMessages} from '@/components/auth-form';
import {routing} from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export default async function AccountAccessPage({
  params,
  searchParams
}: {
  params: Promise<{locale: string}>;
  searchParams: Promise<{next?: string}>;
}) {
  const [{locale}, query] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  const t = await getTranslations('Auth');
  const messages: AuthMessages = {
    account: t('account'),
    admin: t('admin'),
    name: t('name'),
    email: t('email'),
    password: t('password'),
    showPassword: t('showPassword'),
    hidePassword: t('hidePassword'),
    continue: t('continue'),
    login: t('login'),
    register: t('register'),
    creatingAccount: t('creatingAccount'),
    signingIn: t('signingIn'),
    noAccount: t('noAccount'),
    haveAccount: t('haveAccount'),
    switchToRegister: t('switchToRegister'),
    switchToLogin: t('switchToLogin'),
    noAdminAccess: t('noAdminAccess'),
    tryAgain: t('tryAgain')
  };

  return (
    <main className="portal-page auth-entry-page">
      <header className="auth-entry-topbar">
        <Link className="auth-entry-back" href={`/${locale}`}>{t('backToStore')}</Link>
      </header>
      <div className="auth-stage">
        <aside className="auth-scene">
          <Image
            className="auth-scene-logo"
            src="/krabben-books-horizontal.png"
            alt="Krabben Books"
            width={7880}
            height={1865}
            sizes="(max-width: 900px) 150px, 225px"
            unoptimized
          />
          <h1>{t('welcomeTitle')}</h1>
          <p className="auth-scene-copy">{t('welcomeCopy')}</p>
          <p className="auth-scene-note">{t('welcomeNote')}</p>
        </aside>
        <div className="auth-card-pane">
          <AuthForm
            audience="account"
            locale={locale}
            messages={messages}
            returnTo={query.next === `/${locale}/checkout` ? query.next : undefined}
          />
        </div>
      </div>
    </main>
  );
}
