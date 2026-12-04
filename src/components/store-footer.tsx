import Image from 'next/image';
import Link from 'next/link';
import {getTranslations} from 'next-intl/server';
import {CookiePreferencesButton} from '@/components/cookie-consent';
import {CurrencySwitcher} from '@/components/currency-context';
import {LocaleSwitcher} from '@/components/locale-switcher';
import {ScrollControls} from '@/components/scroll-controls';

export async function StoreFooter({locale}: {locale: string}) {
  const [t, home] = await Promise.all([
    getTranslations('Footer'),
    getTranslations('HomePage')
  ]);

  return (
    <>
      <footer className="store-footer">
        <div className="store-footer-top">
          <div className="page-width store-footer-top-inner">
            <a href="#top">{t('backToTop')} <span aria-hidden="true">↑</span></a>
          </div>
        </div>

        <div className="store-footer-inner page-width">
          <div className="store-footer-main">
            <div className="store-footer-brand">
              <Link href={`/${locale}`} aria-label={t('home')}>
                <Image
                  src="/krabben-books-horizontal.png"
                  alt="Krabben Books"
                  width={7880}
                  height={1865}
                  sizes="220px"
                  unoptimized
                  className="store-footer-logo"
                />
              </Link>
              <p>{t('description')}</p>
            </div>

            <nav className="store-footer-links" aria-label={t('explore')}>
              <h2>{t('explore')}</h2>
              <Link href={`/${locale}/search`}>{t('browse')}</Link>
              <Link href={`/${locale}/search?format=ebook`}>{home('ebooks')}</Link>
              <Link href={`/${locale}/search?format=paperback`}>{home('paperbacks')}</Link>
            </nav>

            <nav className="store-footer-links" aria-label={t('books')}>
              <h2>{t('books')}</h2>
              <Link href={`/${locale}/notebooks`}>{home('notebooks')}</Link>
              <Link href={`/${locale}/search?category=coloring`}>{home('coloringBooks')}</Link>
            </nav>

            <nav className="store-footer-links" aria-label={t('account')}>
              <h2>{t('account')}</h2>
              <Link href={`/${locale}/account/access`}>{t('customerAccount')}</Link>
              <Link href={`/${locale}/admin/access`}>{t('staffAccess')}</Link>
            </nav>

          </div>
        </div>

        <div className="store-footer-legal">
          <div className="page-width store-footer-legal-inner">
            <nav aria-label={t('legalLinks')}>
              <Link href={`/${locale}/privacy`}>{t('privacy')}</Link>
              <Link href={`/${locale}/terms`}>{t('terms')}</Link>
              <Link href={`/${locale}/shipping-returns`}>{t('shippingReturns')}</Link>
              <CookiePreferencesButton label={t('privacyChoices')} />
            </nav>
          </div>
        </div>

        <div className="store-footer-bottom">
          <div className="page-width store-footer-bottom-inner">
            <span>{t('copyright')}</span>
            <span className="store-footer-payment-note">{t('paymentNote')}</span>
            <CurrencySwitcher labels={{
              label: t('currencyLabel'),
              loading: t('currencyRatesLoading'),
              unavailable: t('currencyRatesUnavailable'),
              note: t('currencyRateNote'),
              preferenceError: t('currencyPreferenceError')
            }} />
            <LocaleSwitcher locale={locale} />
          </div>
        </div>
      </footer>
      <ScrollControls labels={{
        navigation: t('navigation'),
        toTop: t('scrollToTop'),
        toBottom: t('scrollToBottom')
      }} />
    </>
  );
}
