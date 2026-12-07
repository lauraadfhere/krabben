import type {Metadata} from 'next';
import Link from 'next/link';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Breadcrumbs} from '@/components/catalog/breadcrumbs';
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
    path: '/guides',
    title: t('guidesTitle'),
    description: t('guidesDescription'),
    keywords: [t('guidesTitle'), 'Krabben Books']
  });
}

export default async function GuidesPage({params}: PageProps) {
  const {locale} = await params;
  setRequestLocale(locale);
  const [t, snapshot] = await Promise.all([getTranslations('Discovery'), getCatalogSnapshot()]);
  // Guides in the visitor's language first, then other languages.
  const guides = [...snapshot.guides].sort((a, b) =>
    Number(b.locale === locale) - Number(a.locale === locale) || b.publishedAt.localeCompare(a.publishedAt));
  const dateFormat = new Intl.DateTimeFormat(locale, {dateStyle: 'medium'});

  return (
    <>
      <StoreHeader locale={locale} />
      <main className="page-width discovery-page">
        <Breadcrumbs label={t('breadcrumb')} items={[{label: t('home'), href: `/${locale}`}, {label: t('guidesTitle')}]} />
        <header className="discovery-heading">
          <h1>{t('guidesTitle')}</h1>
          <p>{t('guidesDescription')}</p>
        </header>
        {guides.length === 0 ? <p className="catalog-empty">{t('nothingYet')}</p> : (
          <ul className="guide-list">
            {guides.map((guide) => (
              <li key={guide.id}>
                <article>
                  {guide.heroImageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary media
                    <img src={guide.heroImageUrl} alt="" width={480} height={270} loading="lazy" />
                  )}
                  <div>
                    <p className="guide-meta">
                      <time dateTime={guide.publishedAt}>{dateFormat.format(new Date(guide.publishedAt))}</time>
                      {guide.locale !== locale && <span lang={guide.locale}> · {guide.locale.toUpperCase()}</span>}
                    </p>
                    <h2><Link href={`/${locale}/guides/${guide.slug}`}>{guide.title}</Link></h2>
                    {guide.excerpt && <p>{guide.excerpt}</p>}
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
