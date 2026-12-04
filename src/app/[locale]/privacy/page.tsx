import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {StorePolicyRoute} from '@/components/store-policy-route';
import {createPageMetadata} from '@/lib/seo';

type PolicyPageProps = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: PolicyPageProps): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Policies'});
  return createPageMetadata({
    locale,
    path: '/privacy',
    title: t('privacy.title'),
    description: t('privacy.intro'),
    keywords: ['Krabben Books', t('privacy.title')]
  });
}

export default async function PrivacyPage({params}: PolicyPageProps) {
  const {locale} = await params;
  return <StorePolicyRoute locale={locale} policy="privacy" />;
}
