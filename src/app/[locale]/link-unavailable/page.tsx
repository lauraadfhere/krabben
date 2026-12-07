import type {Metadata} from 'next';
import Link from 'next/link';
import {getTranslations} from 'next-intl/server';
import {InfoPage, infoMetadata} from '@/components/catalog/info-page';

type PageProps = {params: Promise<{locale: string}>};

export const instant = false;

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  return infoMetadata((await params).locale, 'linkUnavailable', '/link-unavailable', false);
}

export default async function LinkUnavailablePage({params}: PageProps) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Discovery'});
  return (
    <InfoPage locale={locale} infoKey="linkUnavailable">
      <div className="not-found-actions">
        <Link className="portal-primary-button" href={`/${locale}/catalog`}>{t('browseAll')}</Link>
        <Link className="community-outline-button" href={`/${locale}/contact?topic=correction`}>{t('reportProblem')}</Link>
      </div>
    </InfoPage>
  );
}
