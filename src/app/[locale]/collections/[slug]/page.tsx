import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Breadcrumbs} from '@/components/catalog/breadcrumbs';
import {JsonLd} from '@/components/catalog/json-ld';
import {ProductGrid, productHref} from '@/components/catalog/product-card';
import {StoreHeader} from '@/components/store-header';
import {getCatalogSnapshot} from '@/lib/catalog/repository';
import type {PublicProduct} from '@/lib/catalog/types';
import {createPageMetadata, SITE_URL} from '@/lib/seo';

type PageProps = {params: Promise<{locale: string; slug: string}>};

export const instant = false;

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  const {locale, slug} = await params;
  const collection = (await getCatalogSnapshot()).collections.find((item) => item.slug === slug);
  if (!collection) return {robots: {index: false}};
  return createPageMetadata({
    locale,
    path: `/collections/${slug}`,
    title: collection.seoTitle || collection.title,
    description: collection.seoDescription || collection.description || collection.title,
    keywords: [collection.title, 'Krabben Books']
  });
}

export default async function CollectionPage({params}: PageProps) {
  const {locale, slug} = await params;
  setRequestLocale(locale);
  const [t, snapshot] = await Promise.all([getTranslations('Discovery'), getCatalogSnapshot()]);
  const collection = snapshot.collections.find((item) => item.slug === slug);
  if (!collection) notFound();
  const byId = new Map(snapshot.products.map((product) => [product.id, product]));
  const products = collection.productIds.map((id) => byId.get(id)).filter((product): product is PublicProduct => Boolean(product));

  return (
    <>
      <StoreHeader locale={locale} />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: collection.title,
        itemListElement: products.map((product, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: `${SITE_URL}${productHref(locale, product)}`,
          name: product.title
        }))
      }} />
      <main className="page-width discovery-page">
        <Breadcrumbs
          label={t('breadcrumb')}
          items={[{label: t('home'), href: `/${locale}`}, {label: t('collectionsTitle'), href: `/${locale}/collections`}, {label: collection.title}]}
        />
        <header className={`collection-hero${collection.heroImageUrl ? ' has-image' : ''}`}>
          {collection.heroImageUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary media
            <img src={collection.heroImageUrl} alt="" width={1200} height={400} />
          )}
          <div>
            {collection.sponsored && <p className="catalog-sponsored">{t('sponsoredCollection')}</p>}
            <h1>{collection.title}</h1>
            {collection.descriptionHtml
              ? <div className="policy-rich-content" dangerouslySetInnerHTML={{__html: collection.descriptionHtml}} />
              : collection.description && <p>{collection.description}</p>}
          </div>
        </header>
        {collection.introHtml && (
          <div className="policy-rich-content collection-intro" dangerouslySetInnerHTML={{__html: collection.introHtml}} />
        )}
        {products.length === 0 ? <p className="catalog-empty">{t('nothingYet')}</p> : (
          <ProductGrid products={products} locale={locale} label={collection.title} />
        )}
      </main>
    </>
  );
}
