import type {Metadata} from 'next';
import {StorePolicyRoute} from '@/components/store-policy-route';
import {createPageMetadata} from '@/lib/seo';
import {getPolicyContent} from '@/lib/policy-content';

type PolicyPageProps = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: PolicyPageProps): Promise<Metadata> {
  const {locale} = await params;
  const content = await getPolicyContent(locale, 'shipping-returns');
  return createPageMetadata({
    locale,
    path: '/shipping-returns',
    title: content.title,
    description: content.intro,
    keywords: ['Krabben Books', content.title]
  });
}

export default async function ShippingReturnsPage({params}: PolicyPageProps) {
  const {locale} = await params;
  return <StorePolicyRoute locale={locale} policy="shipping-returns" />;
}
