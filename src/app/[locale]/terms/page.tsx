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
    path: '/terms',
    title: t('terms.title'),
    description: t('terms.intro'),
    keywords: ['Krabben Books', t('terms.title')]
  });
}

export default async function TermsPage({params}: PolicyPageProps) {
  const {locale} = await params;
  return <StorePolicyRoute locale={locale} policy="terms" />;
}
