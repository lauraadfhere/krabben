import type {Metadata} from 'next';
import {CatalogLandingPage, catalogLandingMetadata, type CatalogLanding} from '@/components/catalog/catalog-page';

type PageProps = {
  params: Promise<{locale: string}>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const landing: CatalogLanding = {path: '/audiobooks', key: 'audiobooks', preset: {type: 'audiobook'}};

export const instant = false;

export function generateMetadata(props: PageProps): Promise<Metadata> {
  return catalogLandingMetadata(landing, props);
}

export default function Page(props: PageProps) {
  return <CatalogLandingPage landing={landing} {...props} />;
}
