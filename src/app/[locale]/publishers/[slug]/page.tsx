import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Breadcrumbs} from '@/components/catalog/breadcrumbs';
import {CatalogBrowser} from '@/components/catalog/catalog-browser';
import {JsonLd} from '@/components/catalog/json-ld';
import {countryLabel} from '@/components/catalog/labels';
import {StoreHeader} from '@/components/store-header';
import {getCatalogSnapshot} from '@/lib/catalog/repository';
import {parseCatalogQuery} from '@/lib/catalog/search';
import {createPageMetadata, SITE_URL} from '@/lib/seo';

type PageProps = {
  params: Promise<{locale: string; slug: string}>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const instant = false;

export async function generateMetadata({params, searchParams}: PageProps): Promise<Metadata> {
  const [{locale, slug}, raw] = await Promise.all([params, searchParams]);
  const publisher = (await getCatalogSnapshot()).publishers.find((item) => item.slug === slug);
  if (!publisher) return {robots: {index: false}};
  const t = await getTranslations({locale, namespace: 'Discovery'});
  return createPageMetadata({
    locale,
    path: `/publishers/${slug}`,
    title: publisher.seoTitle || publisher.name,
    description: publisher.seoDescription || publisher.description || t('publisherFallbackDescription', {name: publisher.name}),
    keywords: [publisher.name, 'Krabben Books'],
    index: Object.keys(raw).length === 0
  });
}

/** Publisher “storefront”: profile, verification status and the publisher's full, filterable catalog. */
export default async function PublisherPage({params, searchParams}: PageProps) {
  const [{locale, slug}, raw] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  const [t, snapshot] = await Promise.all([getTranslations('Discovery'), getCatalogSnapshot()]);
  const publisher = snapshot.publishers.find((item) => item.slug === slug);
  if (!publisher) notFound();
  const productCount = snapshot.products.filter((product) => product.publisher?.id === publisher.id).length;
  const country = countryLabel(locale, publisher.countryCode);

  return (
    <>
      <StoreHeader locale={locale} />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: publisher.name,
        url: `${SITE_URL}/${locale}/publishers/${slug}`,
        ...(publisher.logoUrl ? {logo: publisher.logoUrl} : {}),
        ...(publisher.description ? {description: publisher.description} : {}),
        ...([publisher.websiteUrl, ...publisher.socialLinks].filter(Boolean).length
          ? {sameAs: [publisher.websiteUrl, ...publisher.socialLinks].filter(Boolean)} : {})
      }} />
      <div className="store-banner">
        <div className="page-width store-banner-inner">
          <span className="store-banner-logo" aria-hidden="true">
            {publisher.logoUrl
              // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary media
              ? <img src={publisher.logoUrl} alt="" width={96} height={96} />
              : publisher.name.slice(0, 1)}
          </span>
          <div>
            <h1>{publisher.name}</h1>
            <p className="store-banner-meta">
              {publisher.verified && <span className="verified-badge">✓ {t('verifiedPublisher')}</span>}
              <span>{t('productCount', {count: productCount})}</span>
              {country && <span>{country}</span>}
            </p>
          </div>
          <div className="store-banner-actions">
            {publisher.websiteUrl && (
              <a className="community-outline-button" href={publisher.websiteUrl} rel="noopener noreferrer" target="_blank">{t('website')}</a>
            )}
            {publisher.contactUrl && (
              <a className="community-outline-button" href={publisher.contactUrl} rel="noopener noreferrer" target="_blank">{t('contactPublisher')}</a>
            )}
          </div>
        </div>
      </div>
      <main className="page-width discovery-page">
        <Breadcrumbs
          label={t('breadcrumb')}
          items={[{label: t('home'), href: `/${locale}`}, {label: t('publishersTitle'), href: `/${locale}/publishers`}, {label: publisher.name}]}
        />
        {(publisher.description || publisher.longDescription) && (
          <section className="publisher-about" aria-labelledby="publisher-about-title">
            <h2 id="publisher-about-title">{t('aboutPublisher', {name: publisher.name})}</h2>
            {publisher.description && <p>{publisher.description}</p>}
            {publisher.longDescription && (
              <div className="policy-rich-content" dangerouslySetInnerHTML={{__html: publisher.longDescription}} />
            )}
          </section>
        )}
        {!publisher.verified && (
          <p className="form-hint">
            {t('unverifiedNotice')} <Link href={`/${locale}/contact?topic=publisher-claim`}>{t('claimProfile')}</Link>
          </p>
        )}
        <CatalogBrowser
          snapshot={snapshot}
          locale={locale}
          basePath={`/${locale}/publishers/${slug}`}
          query={parseCatalogQuery(raw)}
          preset={{publisher: slug}}
          view={raw.view === 'list' ? 'list' : 'grid'}
          title={publisher.name}
        />
      </main>
    </>
  );
}
