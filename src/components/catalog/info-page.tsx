import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {Breadcrumbs} from '@/components/catalog/breadcrumbs';
import {StoreHeader} from '@/components/store-header';
import {createPageMetadata} from '@/lib/seo';

type InfoKey = 'about' | 'affiliate' | 'contact' | 'newsletter' | 'linkUnavailable';

export async function infoMetadata(locale: string, key: InfoKey, path: string, index = true): Promise<Metadata> {
  const t = await getTranslations({locale, namespace: 'Discovery'});
  return createPageMetadata({
    locale,
    path,
    title: t(`info_${key}_title`),
    description: t(`info_${key}_description`),
    keywords: [t(`info_${key}_title`), 'Krabben Books'],
    index
  });
}

/** Simple editorial page shell; body paragraphs come from `info_<key>_sections` translations. */
export async function InfoPage({
  locale,
  infoKey,
  children
}: {
  locale: string;
  infoKey: InfoKey;
  children?: React.ReactNode;
}) {
  setRequestLocale(locale);
  const t = await getTranslations('Discovery');
  const sections = t.raw(`info_${infoKey}_sections`) as Array<{heading: string; body: string}> | undefined;

  return (
    <>
      <StoreHeader locale={locale} />
      <main className="page-width discovery-page info-page">
        <Breadcrumbs label={t('breadcrumb')} items={[{label: t('home'), href: `/${locale}`}, {label: t(`info_${infoKey}_title`)}]} />
        <header className="discovery-heading">
          <h1>{t(`info_${infoKey}_title`)}</h1>
          <p>{t(`info_${infoKey}_description`)}</p>
        </header>
        {Array.isArray(sections) && sections.map((section) => (
          <section className="info-section" key={section.heading}>
            <h2>{section.heading}</h2>
            {section.body.split('\n\n').map((paragraph) => <p key={paragraph.slice(0, 40)}>{paragraph}</p>)}
          </section>
        ))}
        {children}
      </main>
    </>
  );
}
