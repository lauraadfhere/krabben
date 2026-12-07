import type {Metadata} from 'next';
import Link from 'next/link';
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
    path: '/publishers',
    title: t('publishersTitle'),
    description: t('publishersDescription'),
    keywords: [t('publishersTitle'), 'Krabben Books']
  });
}

export default async function PublishersPage({params}: PageProps) {
  const {locale} = await params;
  setRequestLocale(locale);
  const [t, snapshot] = await Promise.all([getTranslations('Discovery'), getCatalogSnapshot()]);
  const publishers = [...snapshot.publishers].sort((a, b) => a.name.localeCompare(b.name, locale));

  return (
    <>
      <StoreHeader locale={locale} />
      <main className="page-width discovery-page">
        <Breadcrumbs label={t('breadcrumb')} items={[{label: t('home'), href: `/${locale}`}, {label: t('publishersTitle')}]} />
        <header className="discovery-heading">
          <h1>{t('publishersTitle')}</h1>
          <p>{t('publishersDescription')}</p>
        </header>
        {publishers.length === 0 ? <p className="catalog-empty">{t('nothingYet')}</p> : (
          <Directory
            label={t('publishersTitle')}
            items={publishers.map((publisher) => ({
              id: publisher.id,
              href: `/${locale}/publishers/${publisher.slug}`,
              name: publisher.name,
              description: publisher.description,
              imageUrl: publisher.logoUrl,
              badge: publisher.verified ? t('verifiedPublisher') : undefined,
              meta: t('productCount', {
                count: snapshot.products.filter((product) => product.publisher?.id === publisher.id).length
              })
            }))}
          />
        )}
        <aside className="discovery-callout">
          <h2>{t('publisherCalloutTitle')}</h2>
          <p>{t('publisherCalloutBody')}</p>
          <Link className="portal-primary-button" href={`/${locale}/contact?topic=publisher-claim`}>{t('publisherCalloutAction')}</Link>
        </aside>
      </main>
    </>
  );
}
