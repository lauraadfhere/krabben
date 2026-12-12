import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Breadcrumbs, type Crumb} from '@/components/catalog/breadcrumbs';
import {CatalogBrowser} from '@/components/catalog/catalog-browser';
import {StoreHeader} from '@/components/store-header';
import {getCatalogSnapshot} from '@/lib/catalog/repository';
import {parseCatalogQuery} from '@/lib/catalog/search';
import {createPageMetadata} from '@/lib/seo';

type PageProps = {
  params: Promise<{locale: string; slug: string}>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export const instant = false;

export async function generateMetadata({params, searchParams}: PageProps): Promise<Metadata> {
  const [{locale, slug}, raw] = await Promise.all([params, searchParams]);
  const snapshot = await getCatalogSnapshot();
  const category = snapshot.categories.find((item) => item.slug === slug);
  if (!category) return {robots: {index: false}};
  const t = await getTranslations({locale, namespace: 'Discovery'});
  return createPageMetadata({
    locale,
    path: `/categories/${slug}`,
    title: category.seoTitle || category.name,
    description: category.seoDescription || category.description || t('categoryFallbackDescription', {name: category.name}),
    keywords: [category.name, 'Krabben Books'],
    index: Object.keys(raw).length === 0
  });
}

export default async function CategoryPage({params, searchParams}: PageProps) {
  const [{locale, slug}, raw] = await Promise.all([params, searchParams]);
  setRequestLocale(locale);
  const [t, snapshot] = await Promise.all([getTranslations('Discovery'), getCatalogSnapshot()]);
  const category = snapshot.categories.find((item) => item.slug === slug);
  if (!category) notFound();

  const trail: Crumb[] = [];
  let parentId = category.parentId;
  for (let depth = 0; parentId && depth < 6; depth++) {
    const parent = snapshot.categories.find((item) => item.id === parentId);
    if (!parent) break;
    trail.unshift({label: parent.name, href: `/${locale}/categories/${parent.slug}`});
    parentId = parent.parentId;
  }
  const children = snapshot.categories.filter((item) => item.parentId === category.id);

  return (
    <>
      <StoreHeader locale={locale} />
      <main className="page-width discovery-page">
        <Breadcrumbs
          label={t('breadcrumb')}
          items={[
            {label: t('home'), href: `/${locale}`},
            {label: t('categoriesTitle'), href: `/${locale}/categories`},
            ...trail,
            {label: category.name}
          ]}
        />
        <header className="discovery-heading discovery-heading--media">
          {category.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary media
            <img src={category.imageUrl} alt="" width={160} height={100} />
          )}
          <div>
            <h1>{category.name}</h1>
            {category.descriptionHtml
              ? <div className="policy-rich-content" dangerouslySetInnerHTML={{__html: category.descriptionHtml}} />
              : category.description && <p>{category.description}</p>}
          </div>
        </header>
        {children.length > 0 && (
          <nav className="subcategory-links" aria-label={t('subcategories')}>
            <ul className="product-taxonomy-links">
              {children.map((child) => (
                <li key={child.id}><Link href={`/${locale}/categories/${child.slug}`}>{child.name}</Link></li>
              ))}
            </ul>
          </nav>
        )}
        <CatalogBrowser
          snapshot={snapshot}
          locale={locale}
          basePath={`/${locale}/categories/${slug}`}
          query={parseCatalogQuery(raw)}
          preset={{category: slug}}
          view={raw.view === 'list' ? 'list' : 'grid'}
          title={category.name}
        />
      </main>
    </>
  );
}
