import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {NewsletterSignup} from '@/components/catalog/forms';
import {InfoPage, infoMetadata} from '@/components/catalog/info-page';

type PageProps = {
  params: Promise<{locale: string}>;
  searchParams: Promise<{status?: string}>;
};

export const instant = false;

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  return infoMetadata((await params).locale, 'newsletter', '/newsletter');
}

export default async function NewsletterPage({params, searchParams}: PageProps) {
  const [{locale}, {status}] = await Promise.all([params, searchParams]);
  const t = await getTranslations({locale, namespace: 'Discovery'});
  const message = status === 'done' ? t('unsubscribeDone')
    : status === 'invalid' ? t('unsubscribeInvalid')
      : status === 'error' ? t('unsubscribeError') : '';
  return (
    <InfoPage locale={locale} infoKey="newsletter">
      {message && <p className="dashboard-notice" role="status">{message}</p>}
      <NewsletterSignup locale={locale} source="newsletter-page" />
    </InfoPage>
  );
}
