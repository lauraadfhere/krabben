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
  const footerT = await getTranslations('Footer');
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
    tryAgain: t('tryAgain'),
    forgotPassword: t('forgotPassword'),
    forgotTitle: t('forgotTitle'),
    forgotIntro: t('forgotIntro'),
    sendResetLink: t('sendResetLink'),
    sendingReset: t('sendingReset'),
    resetSent: t('resetSent'),
    backToSignIn: t('backToSignIn')
  };

  return (
    <main className="portal-page auth-entry-page">
      <header className="portal-header auth-entry-header">
        <Link className="portal-brand-logo" href={`/${locale}`} aria-label={t('backToStore')}>
          <Image
            src="/krabben-books-horizontal.png"
            alt="Krabben Books"
            width={7880}
            height={1865}
            sizes="(max-width: 600px) 155px, 220px"
            unoptimized
          />
        </Link>
        <Link className="portal-back-link" href={`/${locale}`}>{t('backToStore')}</Link>
      </header>
      <div className="auth-entry-layout">
        <AuthForm
          audience="account"
          locale={locale}
          messages={messages}
          returnTo={query.next === `/${locale}/checkout` ? query.next : undefined}
        />
      </div>
      <footer className="auth-entry-footer">
        <Link href={`/${locale}/privacy`}>{footerT('privacy')}</Link>
        <span aria-hidden="true">·</span>
        <Link href={`/${locale}/terms`}>{footerT('terms')}</Link>
      </footer>
    </main>
  );
}
