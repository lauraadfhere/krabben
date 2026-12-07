import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Breadcrumbs} from '@/components/catalog/breadcrumbs';
import {Directory} from '@/components/catalog/directory';
import {StoreHeader} from '@/components/store-header';
import {getCatalogSnapshot} from '@/lib/catalog/repository';
import {createPageMetadata} from '@/lib/seo';

type PageProps = {params: Promise<{locale: string}>};

export const instant = false;

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Discovery'});
  return createPageMetadata({
    locale,
    path: '/collections',
    title: t('collectionsTitle'),
    description: t('collectionsDescription'),
    keywords: [t('collectionsTitle'), 'Krabben Books']
  });
}

export default async function CollectionsPage({params}: PageProps) {
  const {locale} = await params;
  setRequestLocale(locale);
  const [t, snapshot] = await Promise.all([getTranslations('Discovery'), getCatalogSnapshot()]);
  const collections = [...snapshot.collections].sort((a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder);

  return (
    <>
      <StoreHeader locale={locale} />
      <main className="page-width discovery-page">
        <Breadcrumbs label={t('breadcrumb')} items={[{label: t('home'), href: `/${locale}`}, {label: t('collectionsTitle')}]} />
        <header className="discovery-heading">
          <h1>{t('collectionsTitle')}</h1>
          <p>{t('collectionsDescription')}</p>
        </header>
        {collections.length === 0 ? <p className="catalog-empty">{t('nothingYet')}</p> : (
          <Directory
            label={t('collectionsTitle')}
            items={collections.map((collection) => ({
              id: collection.id,
              href: `/${locale}/collections/${collection.slug}`,
              name: collection.title,
              description: collection.description,
              imageUrl: collection.heroImageUrl,
              badge: collection.sponsored ? t('sponsored') : collection.featured ? t('featuredCollection') : undefined,
              meta: t('productCount', {count: collection.productIds.length})
            }))}
          />
        )}
      </main>
    </>
  );
}
