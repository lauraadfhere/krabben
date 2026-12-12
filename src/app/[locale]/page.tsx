import Image from 'next/image';
import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {BookShelf} from '@/components/book-shelf';
import {HomeDiscovery} from '@/components/catalog/home-discovery';
import {CartLink} from '@/components/cart-context';
import {LocaleSwitcher} from '@/components/locale-switcher';
import {SocialLinks} from '@/components/social-links';
import {routing} from '@/i18n/routing';
import {appwriteConfig} from '@/lib/appwrite/server';
import {createPageMetadata} from '@/lib/seo';
import {getStoreLogoUrl} from '@/lib/site-branding';
import {getCatalogSnapshot} from '@/lib/catalog/repository';

type HomePageProps = {
  params: Promise<{locale: string}>;
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export async function generateMetadata({
  params
}: HomePageProps): Promise<Metadata> {
  const {locale} = await params;
  const [metadataT, homeT] = await Promise.all([
    getTranslations({locale, namespace: 'Metadata'}),
    getTranslations({locale, namespace: 'HomePage'})
  ]);
  return createPageMetadata({
    locale,
    path: '',
    title: metadataT('homeTitle'),
    description: metadataT('description'),
    keywords: [
      'Krabben Books',
      homeT('ebooks'),
      homeT('paperbacks'),
      homeT('notebooks'),
      homeT('coloringBooks')
    ]
  });
}

export default async function HomePage({params}: HomePageProps) {
  const {locale} = await params;
  setRequestLocale(locale);
  const [t, booksT, logoUrl, snapshot] = await Promise.all([
    getTranslations('HomePage'),
    getTranslations('Books'),
    getStoreLogoUrl(),
    getCatalogSnapshot()
  ]);
  const spotlight = snapshot.products.find((product) => product.featured) ?? snapshot.products[0] ?? null;

  return (
    <>
      <div className="delivery-bar">
        <svg aria-hidden="true" viewBox="0 0 16 16">
          <path d="m3.3 8.2 2.8 2.7 6.6-6" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        <span>{t('deliveryNotice')}</span>
      </div>

      <div className="store-header-wrap homepage-header-wrap">
        <div className="page-width">
          <header className="store-header homepage-header">
            <nav className="category-navigation" aria-label={t('categoryNavigation')}>
              <a href={`/${locale}/ebooks`}>{t('ebooks')}</a>
              <a href={`/${locale}/catalog?format=paperback`}>{t('paperbacks')}</a>
              <a href={`/${locale}/notebooks`}>{t('notebooks')}</a>
              <a href={`/${locale}/catalog?category=coloring`}>{t('coloringBooks')}</a>
              <a href={`/${locale}/catalog`}>{t('catalogLink')}</a>
              <a href={`/${locale}/collections`}>{t('collectionsLink')}</a>
              <a href={`/${locale}/guides`}>{t('guidesLink')}</a>
            </nav>

            <div className="header-actions">
              <SocialLinks />
              <a className="search-link" href={`/${locale}/catalog`} aria-label={t('searchBooks')}>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 4.5 4.5" />
                </svg>
              </a>
              <a className="utility-icon account-icon" href={`/${locale}/account`} aria-label={t('accountLink')}>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <circle cx="12" cy="8" r="3.3" />
                  <path d="M5 20c.5-3.5 3.2-5.8 7-5.8s6.5 2.3 7 5.8" />
                </svg>
              </a>
              <CartLink locale={locale} label={t('cartLink')} />
              <div className="locale-control">
                <svg className="locale-globe" aria-hidden="true" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3 12h18M12 3c2.4 2.5 3.5 5.5 3.5 9s-1.1 6.5-3.5 9c-2.4-2.5-3.5-5.5-3.5-9s1.1-6.5 3.5-9Z" />
                </svg>
                <LocaleSwitcher locale={locale} />
              </div>
            </div>
          </header>
        </div>
      </div>

      <section className="storefront-hero" aria-labelledby="hero-title">
        <div className="page-width">
          <div className="hero-content">
            <Image
              className="hero-logo"
              src={logoUrl}
              alt="Krabben Books"
              width={7880}
              height={1865}
              sizes="(max-width: 600px) 250px, 210px"
              unoptimized
              priority
            />
            <h1 id="hero-title">{t('heroTitle')}</h1>
            <p className="hero-copy">{t('heroDescription')}</p>
            <form className="hero-search" action={`/${locale}/catalog`} method="get" role="search">
              <label className="visually-hidden" htmlFor={`hero-search-${locale}`}>
                {booksT('searchPlaceholder')}
              </label>
              <input
                id={`hero-search-${locale}`}
                autoComplete="off"
                maxLength={100}
                name="q"
                placeholder={booksT('searchPlaceholder')}
                type="search"
              />
              <button type="submit" aria-label={booksT('searchSubmit')}>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 4.5 4.5" />
                </svg>
                <span className="visually-hidden">{booksT('searchSubmit')}</span>
              </button>
            </form>
          </div>
        </div>
      </section>

      {spotlight && (
        <section className="editorial-spotlight page-width" aria-labelledby="spotlight-title">
          <a className="editorial-spotlight-media" href={`/${locale}/books/${spotlight.id}`}>
            {spotlight.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary cover
              <img src={spotlight.coverUrl} alt={spotlight.coverAlt || spotlight.title} width={880} height={620} />
            ) : (
              <div className="book-cover-fallback"><span>{spotlight.title}</span></div>
            )}
          </a>
          <div className="editorial-spotlight-text">
            <p className="editorial-spotlight-eyebrow">{t('spotlightEyebrow')}</p>
            <h2 id="spotlight-title">{spotlight.title}</h2>
            {spotlight.authorName && <p className="editorial-spotlight-author">{spotlight.authorName}</p>}
            {spotlight.description && (
              <p className="editorial-spotlight-copy">
                {spotlight.description.length > 260 ? `${spotlight.description.slice(0, 260).trimEnd()}…` : spotlight.description}
              </p>
            )}
            <a className="editorial-spotlight-cta" href={`/${locale}/books/${spotlight.id}`}>{t('readMore')}</a>
          </div>
        </section>
      )}

      <main className="page-width">
        <section className="trending-section" id="categories" aria-labelledby="category-title">
          <h2 id="category-title">{t('trendingTitle')}</h2>
          <ul className="category-tags">
            <li><a className="category-tag" href={`/${locale}/catalog?category=books`}>{t('booksSection')}</a></li>
            <li><a className="category-tag" href={`/${locale}/ebooks`}>{t('ebooksSection')}</a></li>
            <li><a className="category-tag" href={`/${locale}/notebooks`}>{t('notebooksSection')}</a></li>
            <li><a className="category-tag" href={`/${locale}/catalog?category=coloring-books`}>{t('coloringSection')}</a></li>
            <li><a className="category-tag" href={`/${locale}/catalog?category=practical-books`}>{t('practicalSection')}</a></li>
            <li><a className="category-tag" href={`/${locale}/catalog?category=activity-books`}>{t('activitiesSection')}</a></li>
          </ul>
        </section>
        <BookShelf
          locale={locale}
          homeSections={[
            {category: 'featured', title: t('bestsellers'), viewAll: t('viewAll')},
            {category: 'books', title: t('booksSection'), viewAll: t('viewAll')},
            {category: 'ebooks', title: t('ebooksSection'), viewAll: t('viewAll')},
            {category: 'notebooks', title: t('notebooksSection'), viewAll: t('viewAll')},
            {category: 'coloring-books', title: t('coloringSection'), viewAll: t('viewAll')},
            {category: 'practical-books', title: t('practicalSection'), viewAll: t('viewAll')},
            {category: 'activity-books', title: t('activitiesSection'), viewAll: t('viewAll')}
          ]}
          appwrite={{
            endpoint: appwriteConfig.endpoint,
            projectId: appwriteConfig.projectId,
            bookCoversBucketId: appwriteConfig.bookCoversBucketId
          }}
          labels={{
            title: booksT('title'),
            loading: booksT('loading'),
            unavailable: booksT('unavailable'),
            empty: booksT('empty'),
            ebook: booksT('ebook'),
            paperback: booksT('paperback'),
            notebook: booksT('notebook'),
            stock: booksT('stock'),
            searchPlaceholder: booksT('searchPlaceholder'),
            searchSubmit: booksT('searchSubmit'),
            allFormats: booksT('allFormats'),
            allCategories: booksT('allCategories'),
            notebookCategory: booksT('notebookCategory'),
            coloringCategory: booksT('coloringCategory'),
            booksCategory: booksT('booksCategory'),
            practicalCategory: booksT('practicalCategory'),
            activitiesCategory: booksT('activitiesCategory'),
            noResults: booksT('noResults'),
            addToCart: booksT('addToCart'),
            addedToCart: booksT('addedToCart'),
            demoPreview: booksT('demoPreview'),
            previewOnly: booksT('previewOnly'),
            pricePending: booksT('pricePending'),
            retailerOptions: booksT('retailerOptions')
          }}
        />
      </main>

      <HomeDiscovery locale={locale} />

      <section className="home-discovery-section page-width" aria-labelledby="home-discovery-title">
        <div className="home-discovery-heading">
          <p className="portal-eyebrow">{t('discoveryEyebrow')}</p>
          <h2 id="home-discovery-title">{t('discoveryTitle')}</h2>
        </div>
        <div className="home-discovery-grid">
          <article className="home-discovery-card">
            <div className="home-discovery-card-title">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M4 5.5c2.8-.9 5.5-.5 8 1.2v12c-2.5-1.7-5.2-2.1-8-1.2v-12Zm16 0c-2.8-.9-5.5-.5-8 1.2v12c2.5-1.7 5.2-2.1 8-1.2v-12Z" />
              </svg>
              <h3>{t('discoveryCollectionTitle')}</h3>
            </div>
            <p>{t('discoveryCollectionCopy')}</p>
            <a className="home-discovery-link" href={`/${locale}/catalog`}>
              {t('discoveryCollectionLink')}
            </a>
          </article>
          <article className="home-discovery-card home-discovery-card-featured">
            <div className="home-discovery-card-title">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M5 4.5h14v15H5zM8 8h8M8 12h8M8 16h5" />
              </svg>
              <h3>{t('discoveryNotebooksTitle')}</h3>
            </div>
            <p>{t('discoveryNotebooksCopy')}</p>
            <a className="home-discovery-link" href={`/${locale}/notebooks`}>
              {t('discoveryNotebooksLink')}
            </a>
          </article>
          <article className="home-discovery-card">
            <div className="home-discovery-card-title">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M4 6.5h16v11H4zM4 8l8 5 8-5M8 3.5h8" />
              </svg>
              <h3>{t('discoveryHelpTitle')}</h3>
            </div>
            <p>{t('discoveryHelpCopy')}</p>
            <a className="home-discovery-link" href={`/${locale}/shipping-returns`}>
              {t('discoveryHelpLink')}
            </a>
          </article>
        </div>
      </section>

      <section id="faq" className="home-faq-section page-width" aria-labelledby="home-faq-title">
        <div className="home-faq-heading">
          <h2 id="home-faq-title">{t('faqTitle')}</h2>
          <a className="home-faq-account-link" href={`/${locale}/account/access`}>
            {t('faqCreateAccount')}
          </a>
        </div>
        <div className="home-faq-list">
          <details>
            <summary>{t('faqFormatsQuestion')}</summary>
            <p>{t('faqFormatsAnswer')}</p>
          </details>
          <details>
            <summary>{t('faqOrderingQuestion')}</summary>
            <p>{t('faqOrderingAnswer')}</p>
          </details>
          <details>
            <summary>{t('faqAccountQuestion')}</summary>
            <p>{t('faqAccountAnswer')}</p>
          </details>
          <details>
            <summary>{t('faqDownloadsQuestion')}</summary>
            <p>{t('faqDownloadsAnswer')}</p>
          </details>
        </div>
      </section>
    </>
  );
}
