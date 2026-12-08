import {getTranslations, setRequestLocale} from 'next-intl/server';
import Link from 'next/link';
import {AuthForm, type AuthMessages} from '@/components/auth-form';
import {routing} from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export default async function AdminAccessPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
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
    <main className="portal-page">
      <header className="portal-header">
        <Link className="portal-brand" href={`/${locale}`}>Krabben Books</Link>
        <Link className="portal-back-link" href={`/${locale}`}>{t('backToStore')}</Link>
      </header>
      <AuthForm audience="admin" locale={locale} messages={messages} />
      <footer className="auth-entry-footer">
        <Link href={`/${locale}/privacy`}>{footerT('privacy')}</Link>
        <span aria-hidden="true">·</span>
        <Link href={`/${locale}/terms`}>{footerT('terms')}</Link>
      </footer>
    </main>
  );
}
