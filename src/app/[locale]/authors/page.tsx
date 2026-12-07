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
    path: '/authors',
    title: t('authorsTitle'),
    description: t('authorsDescription'),
    keywords: [t('authorsTitle'), 'Krabben Books']
  });
}

export default async function AuthorsPage({params}: PageProps) {
  const {locale} = await params;
  setRequestLocale(locale);
  const [t, snapshot] = await Promise.all([getTranslations('Discovery'), getCatalogSnapshot()]);
  const authors = [...snapshot.authors].sort((a, b) => a.name.localeCompare(b.name, locale));

  return (
    <>
      <StoreHeader locale={locale} />
      <main className="page-width discovery-page">
        <Breadcrumbs label={t('breadcrumb')} items={[{label: t('home'), href: `/${locale}`}, {label: t('authorsTitle')}]} />
        <header className="discovery-heading">
          <h1>{t('authorsTitle')}</h1>
          <p>{t('authorsDescription')}</p>
        </header>
        {authors.length === 0 ? <p className="catalog-empty">{t('nothingYet')}</p> : (
          <Directory
            variant="people"
            label={t('authorsTitle')}
            items={authors.map((author) => ({
              id: author.id,
              href: `/${locale}/authors/${author.slug}`,
              name: author.name,
              imageUrl: author.portraitUrl,
              meta: t('productCount', {
                count: snapshot.products.filter((product) => product.authors.some((item) => item.id === author.id)).length
              })
            }))}
          />
        )}
      </main>
    </>
  );
}
