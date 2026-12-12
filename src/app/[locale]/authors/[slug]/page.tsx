import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Breadcrumbs} from '@/components/catalog/breadcrumbs';
import {JsonLd} from '@/components/catalog/json-ld';
import {ProductGrid} from '@/components/catalog/product-card';
import {StoreHeader} from '@/components/store-header';
import {getCatalogSnapshot} from '@/lib/catalog/repository';
import {queryCatalog} from '@/lib/catalog/search';
import {createPageMetadata, SITE_URL} from '@/lib/seo';

type PageProps = {params: Promise<{locale: string; slug: string}>};

export const instant = false;

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  const {locale, slug} = await params;
  const author = (await getCatalogSnapshot()).authors.find((item) => item.slug === slug);
  if (!author) return {robots: {index: false}};
  const t = await getTranslations({locale, namespace: 'Discovery'});
  return createPageMetadata({
    locale,
    path: `/authors/${slug}`,
    title: author.seoTitle || author.name,
    description: author.seoDescription || author.biography.slice(0, 155) || t('authorFallbackDescription', {name: author.name}),
    keywords: [author.name, 'Krabben Books']
  });
}

export default async function AuthorPage({params}: PageProps) {
  const {locale, slug} = await params;
  setRequestLocale(locale);
  const [t, snapshot] = await Promise.all([getTranslations('Discovery'), getCatalogSnapshot()]);
  const author = snapshot.authors.find((item) => item.slug === slug);
  if (!author) notFound();
  const products = queryCatalog(snapshot, {author: slug, sort: 'newest', pageSize: 100}).items;

  return (
    <>
      <StoreHeader locale={locale} />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: author.name,
        url: `${SITE_URL}/${locale}/authors/${slug}`,
        ...(author.biography ? {description: author.biography.slice(0, 500)} : {}),
        ...(author.portraitUrl ? {image: author.portraitUrl} : {}),
        ...([author.websiteUrl, ...author.socialLinks].filter(Boolean).length
          ? {sameAs: [author.websiteUrl, ...author.socialLinks].filter(Boolean)} : {})
      }} />
      <main className="page-width discovery-page">
        <Breadcrumbs
          label={t('breadcrumb')}
          items={[{label: t('home'), href: `/${locale}`}, {label: t('authorsTitle'), href: `/${locale}/authors`}, {label: author.name}]}
        />
        <header className="profile-heading">
          <span className="profile-avatar" aria-hidden="true">
            {author.portraitUrl
              // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary media
              ? <img src={author.portraitUrl} alt="" width={140} height={140} />
              : author.name.slice(0, 1)}
          </span>
          <div>
            <p className="portal-eyebrow">{t('author')}</p>
            <h1>{author.name}</h1>
            {author.biographyHtml
              ? <div className="profile-bio policy-rich-content" dangerouslySetInnerHTML={{__html: author.biographyHtml}} />
              : author.biography && <p className="profile-bio">{author.biography}</p>}
            {(author.websiteUrl || author.socialLinks.length > 0) && (
              <ul className="profile-links">
                {author.websiteUrl && <li><a href={author.websiteUrl} rel="noopener noreferrer" target="_blank">{t('website')}</a></li>}
                {author.socialLinks.map((link) => (
                  <li key={link}><a href={link} rel="noopener noreferrer" target="_blank">{new URL(link).hostname.replace(/^www\./, '')}</a></li>
                ))}
              </ul>
            )}
          </div>
        </header>
        <section className="discovery-section" aria-labelledby="author-products">
          <h2 id="author-products">{t('productsBy', {name: author.name})}</h2>
          {products.length === 0 ? <p className="catalog-empty">{t('nothingYet')}</p> : (
            <ProductGrid products={products} locale={locale} />
          )}
        </section>
      </main>
    </>
  );
}
