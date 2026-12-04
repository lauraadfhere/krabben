import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {redirect} from 'next/navigation';
import {CheckoutForm} from '@/components/checkout-form';
import {getCurrentUser} from '@/lib/appwrite/server';
import {routing} from '@/i18n/routing';

export const metadata: Metadata = {
  robots: {index: false, follow: false}
};

export const instant = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export default async function CheckoutPage({
  params
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  setRequestLocale(locale);
  const [user, t] = await Promise.all([
    getCurrentUser(),
    getTranslations('Checkout')
  ]);
  if (!user) {
    redirect(`/${locale}/account/access?next=${encodeURIComponent(`/${locale}/checkout`)}`);
  }

  return (
    <CheckoutForm
      locale={locale}
      customerName={user.name}
      customerEmail={user.email}
      labels={{
        title: t('title'),
        loading: t('loading'),
        unavailable: t('unavailable'),
        empty: t('empty'),
        shippingTitle: t('shippingTitle'),
        fullName: t('fullName'),
        address: t('address'),
        city: t('city'),
        postalCode: t('postalCode'),
        country: t('country'),
        summary: t('summary'),
        subtotal: t('subtotal'),
        currencyNotice: t('currencyNotice'),
        placeOrder: t('placeOrder'),
        submitting: t('submitting'),
        pendingPayment: t('pendingPayment'),
        success: t('success'),
        backToCart: t('backToCart'),
        browse: t('browse'),
        error: t('error')
      }}
    />
  );
}
