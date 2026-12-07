import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Breadcrumbs} from '@/components/catalog/breadcrumbs';
import {GuideViewTracker} from '@/components/catalog/guide-view-tracker';
import {JsonLd} from '@/components/catalog/json-ld';
import {ProductGrid} from '@/components/catalog/product-card';
import {StoreHeader} from '@/components/store-header';
import {getCatalogSnapshot} from '@/lib/catalog/repository';
import type {PublicProduct} from '@/lib/catalog/types';
import {createPageMetadata, SITE_URL} from '@/lib/seo';

type PageProps = {params: Promise<{locale: string; slug: string}>};

export const instant = false;

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  const {locale, slug} = await params;
  const guide = (await getCatalogSnapshot()).guides.find((item) => item.slug === slug);
  if (!guide) return {robots: {index: false}};
  const metadata = createPageMetadata({
    locale,
    path: `/guides/${slug}`,
    title: guide.seoTitle || guide.title,
    description: guide.seoDescription || guide.excerpt || guide.title,
    keywords: [guide.title, 'Krabben Books']
  });
  return {...metadata, openGraph: {...metadata.openGraph, type: 'article', ...(guide.heroImageUrl ? {images: [guide.heroImageUrl]} : {})}};
}

export default async function GuidePage({params}: PageProps) {
  const {locale, slug} = await params;
  setRequestLocale(locale);
  const [t, snapshot] = await Promise.all([getTranslations('Discovery'), getCatalogSnapshot()]);
  const guide = snapshot.guides.find((item) => item.slug === slug);
  if (!guide) notFound();
  const byId = new Map(snapshot.products.map((product) => [product.id, product]));
  const products = guide.productIds.map((id) => byId.get(id)).filter((product): product is PublicProduct => Boolean(product));
  const dateFormat = new Intl.DateTimeFormat(locale, {dateStyle: 'long'});

  return (
    <>
      <StoreHeader locale={locale} />
      <GuideViewTracker id={guide.id} />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: guide.title,
        datePublished: guide.publishedAt,
        dateModified: guide.updatedAt,
        inLanguage: guide.locale,
        mainEntityOfPage: `${SITE_URL}/${locale}/guides/${slug}`,
        ...(guide.authorName ? {author: {'@type': 'Person', name: guide.authorName}} : {author: {'@type': 'Organization', name: 'Krabben Books'}}),
        ...(guide.heroImageUrl ? {image: guide.heroImageUrl} : {}),
        publisher: {'@type': 'Organization', name: 'Krabben Books'}
      }} />
      <main className="page-width discovery-page guide-page">
        <Breadcrumbs
          label={t('breadcrumb')}
          items={[{label: t('home'), href: `/${locale}`}, {label: t('guidesTitle'), href: `/${locale}/guides`}, {label: guide.title}]}
        />
        <article className="guide-article" lang={guide.locale} dir={guide.locale === 'ar' ? 'rtl' : undefined}>
          <header>
            <h1>{guide.title}</h1>
            <p className="guide-meta">
              {guide.authorName && <span>{t('byAuthor', {name: guide.authorName})} · </span>}
              <time dateTime={guide.publishedAt}>{dateFormat.format(new Date(guide.publishedAt))}</time>
            </p>
            {guide.heroImageUrl && (
              // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary media
              <img src={guide.heroImageUrl} alt="" width={1200} height={630} />
            )}
          </header>
          <div className="policy-rich-content" dangerouslySetInnerHTML={{__html: guide.bodyHtml}} />
        </article>
        {products.length > 0 && (
          <section className="discovery-section" aria-labelledby="guide-products">
            <h2 id="guide-products">{t('mentionedInGuide')}</h2>
            <ProductGrid products={products} locale={locale} />
          </section>
        )}
      </main>
    </>
  );
}
