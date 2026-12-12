import type {Metadata} from 'next';
import {Fraunces, Inter} from 'next/font/google';
import {hasLocale} from 'next-intl';
import {NextIntlClientProvider} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {CartProvider} from '@/components/cart-context';
import {CookieConsent} from '@/components/cookie-consent';
import {CurrencyProvider} from '@/components/currency-context';
import {SavedBooksProvider} from '@/components/saved-books-context';
import {StoreFooter} from '@/components/store-footer';
import {routing} from '@/i18n/routing';
import {SITE_URL} from '@/lib/seo';
import {getStoreLogoUrl} from '@/lib/site-branding';
import '../globals.css';
import '../discovery.css';

const fontSans = Inter({subsets: ['latin'], variable: '--font-sans', display: 'swap'});
const fontDisplay = Fraunces({subsets: ['latin'], variable: '--font-display', display: 'swap'});

type LocaleLayoutProps = Readonly<{
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}>;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export async function generateMetadata({
  params
}: Pick<LocaleLayoutProps, 'params'>): Promise<Metadata> {
  const {locale} = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const t = await getTranslations({locale, namespace: 'Metadata'});
  const logoUrl = await getStoreLogoUrl();

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t('title'),
      template: '%s | Krabben Books'
    },
    description: t('description'),
    applicationName: 'Krabben Books',
    icons: {
      icon: '/api/site-icon',
      shortcut: '/api/site-icon',
      apple: '/api/site-icon'
    },
    keywords: t('keywords'),
    openGraph: {
      title: t('title'),
      description: t('description'),
      siteName: 'Krabben Books',
      locale: locale === 'fr' ? 'fr_FR' : locale === 'ar' ? 'ar' : 'en_GB',
      type: 'website',
      images: [logoUrl]
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
      images: [logoUrl]
    },
    robots: {
      index: true,
      follow: true
    }
  };
}

export default async function LocaleLayout({
  children,
  params
}: LocaleLayoutProps) {
  const {locale} = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const cookies = await getTranslations({locale, namespace: 'CookieConsent'});

  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} className={`${fontSans.variable} ${fontDisplay.variable}`}>
      <body id="top">
        <NextIntlClientProvider>
          <CurrencyProvider>
            <CartProvider>
              <SavedBooksProvider>
                {children}
                <CookieConsent
                  privacyHref={`/${locale}/privacy`}
                  termsHref={`/${locale}/terms`}
                  shippingReturnsHref={`/${locale}/shipping-returns`}
                  labels={{
                    continueWithout: cookies('continueWithout'),
                    title: cookies('title'),
                    description: cookies('description'),
                    privacyPolicy: cookies('privacyPolicy'),
                    terms: cookies('terms'),
                    shippingReturns: cookies('shippingReturns'),
                    policyLinks: cookies('policyLinks'),
                    customize: cookies('customize'),
                    acceptAll: cookies('acceptAll'),
                    preferencesTitle: cookies('preferencesTitle'),
                    preferencesDescription: cookies('preferencesDescription'),
                    essential: cookies('essential'),
                    alwaysOn: cookies('alwaysOn'),
                    analytics: cookies('analytics'),
                    personalization: cookies('personalization'),
                    marketing: cookies('marketing'),
                    rejectOptional: cookies('rejectOptional'),
                    saveChoices: cookies('saveChoices'),
                    back: cookies('back'),
                    storageError: cookies('storageError')
                  }}
                />
                <StoreFooter locale={locale} />
              </SavedBooksProvider>
            </CartProvider>
          </CurrencyProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
