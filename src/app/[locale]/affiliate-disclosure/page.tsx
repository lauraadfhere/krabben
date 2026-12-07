import type {Metadata} from 'next';
import {InfoPage, infoMetadata} from '@/components/catalog/info-page';

type PageProps = {params: Promise<{locale: string}>};

export const instant = false;

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  return infoMetadata((await params).locale, 'affiliate', '/affiliate-disclosure');
}

export default async function AffiliateDisclosurePage({params}: PageProps) {
  return <InfoPage locale={(await params).locale} infoKey="affiliate" />;
}
