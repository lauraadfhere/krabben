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
    path: '/categories',
    title: t('categoriesTitle'),
    description: t('categoriesDescription'),
    keywords: [t('categoriesTitle'), 'Krabben Books']
  });
}

export default async function CategoriesPage({params}: PageProps) {
  const {locale} = await params;
  setRequestLocale(locale);
  const [t, snapshot] = await Promise.all([getTranslations('Discovery'), getCatalogSnapshot()]);
  const count = (id: string) => snapshot.products.filter((product) =>
    product.categories.some((category) => category.id === id)).length;
  const kinds = ['subject', 'notebook-use', 'audience'] as const;

  return (
    <>
      <StoreHeader locale={locale} />
      <main className="page-width discovery-page">
        <Breadcrumbs label={t('breadcrumb')} items={[{label: t('home'), href: `/${locale}`}, {label: t('categoriesTitle')}]} />
        <header className="discovery-heading">
          <h1>{t('categoriesTitle')}</h1>
          <p>{t('categoriesDescription')}</p>
        </header>
        {snapshot.categories.length === 0 && <p className="catalog-empty">{t('nothingYet')}</p>}
        {kinds.map((kind) => {
          const categories = snapshot.categories.filter((category) => category.kind === kind && !category.parentId);
          if (categories.length === 0) return null;
          return (
            <section className="discovery-section" key={kind} aria-labelledby={`kind-${kind}`}>
              <h2 id={`kind-${kind}`}>{t(`categoryKind_${kind}`)}</h2>
              <Directory
                label={t(`categoryKind_${kind}`)}
                items={categories.map((category) => ({
                  id: category.id,
                  href: `/${locale}/categories/${category.slug}`,
                  name: category.name,
                  description: category.description,
                  imageUrl: category.imageUrl,
                  meta: t('productCount', {count: count(category.id)})
                }))}
              />
            </section>
          );
        })}
      </main>
    </>
  );
}
