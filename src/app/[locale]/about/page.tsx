import type {Metadata} from 'next';
import Link from 'next/link';
import {getTranslations} from 'next-intl/server';
import {InfoPage, infoMetadata} from '@/components/catalog/info-page';

type PageProps = {params: Promise<{locale: string}>};

export const instant = false;

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  return infoMetadata((await params).locale, 'about', '/about');
}

export default async function AboutPage({params}: PageProps) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Discovery'});
  return (
    <InfoPage locale={locale} infoKey="about">
      <ul className="product-taxonomy-links">
        <li><Link href={`/${locale}/catalog`}>{t('browseAll')}</Link></li>
        <li><Link href={`/${locale}/affiliate-disclosure`}>{t('affiliateDisclosure')}</Link></li>
        <li><Link href={`/${locale}/contact`}>{t('info_contact_title')}</Link></li>
      </ul>
    </InfoPage>
  );
}
