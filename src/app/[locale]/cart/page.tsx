import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {CartPage} from '@/components/cart-page';
import {routing} from '@/i18n/routing';
import {appwriteConfig} from '@/lib/appwrite/server';

export const metadata: Metadata = {
  robots: {index: false, follow: false}
};

export const instant = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export default async function CartRoute({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations('Cart');

  return (
    <CartPage
      locale={locale}
      appwrite={{
        endpoint: appwriteConfig.endpoint,
        projectId: appwriteConfig.projectId,
        bookCoversBucketId: appwriteConfig.bookCoversBucketId
      }}
      labels={{
        title: t('title'),
        loading: t('loading'),
        unavailable: t('unavailable'),
        empty: t('empty'),
        continueShopping: t('continueShopping'),
        checkout: t('checkout'),
        quantity: t('quantity'),
        remove: t('remove'),
        subtotal: t('subtotal'),
        stockWarning: t('stockWarning'),
        missingBook: t('missingBook'),
        add: t('add'),
        subtract: t('subtract')
      }}
    />
  );
}
