import Image from 'next/image';
import Link from 'next/link';
import {getTranslations} from 'next-intl/server';
import {CartLink} from '@/components/cart-context';
import {LocaleSwitcher} from '@/components/locale-switcher';
import {SocialLinks} from '@/components/social-links';
import {getStoreLogoUrl} from '@/lib/site-branding';

export async function StoreHeader({
  locale,
  surface = 'default'
}: {
  locale: string;
  surface?: 'default' | 'paper';
}) {
  const [t, books, logoUrl] = await Promise.all([
    getTranslations('HomePage'),
    getTranslations('Books'),
    getStoreLogoUrl()
  ]);

  return (
    <div className={`store-header-wrap${surface === 'paper' ? ' store-header-wrap--paper' : ''}`}>
      <header className="store-header store-header-interior page-width">
        <Link className="store-brand" href={`/${locale}`} aria-label="Krabben Books">
          <Image
            src={logoUrl}
            alt="Krabben Books"
            width={7880}
            height={1865}
            sizes="(max-width: 760px) 150px, 190px"
            unoptimized
            priority
          />
        </Link>

        <details className="store-menu">
          <summary aria-label={t('categoryNavigation')}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <span>{t('menuLabel')}</span>
          </summary>
          <nav className="store-menu-links" aria-label={t('categoryNavigation')}>
            <Link href={`/${locale}/search?format=ebook`}>{t('ebooks')}</Link>
            <Link href={`/${locale}/search?format=paperback`}>{t('paperbacks')}</Link>
            <Link href={`/${locale}/notebooks`}>{t('notebooks')}</Link>
            <Link href={`/${locale}/search?category=coloring`}>{t('coloringBooks')}</Link>
            <Link href={`/${locale}/audiobooks`}>{t('audiobooksLink')}</Link>
            <Link href={`/${locale}/journals`}>{t('journalsLink')}</Link>
            <Link href={`/${locale}/workbooks`}>{t('workbooksLink')}</Link>
            <Link href={`/${locale}/catalog`}>{t('catalogLink')}</Link>
            <Link href={`/${locale}/categories`}>{t('categoriesLink')}</Link>
            <Link href={`/${locale}/publishers`}>{t('publishersLink')}</Link>
            <Link href={`/${locale}/authors`}>{t('authorsLink')}</Link>
            <Link href={`/${locale}/collections`}>{t('collectionsLink')}</Link>
            <Link href={`/${locale}/guides`}>{t('guidesLink')}</Link>
            <Link href={`/${locale}/about`}>{t('aboutLink')}</Link>
          </nav>
        </details>

        <form className="store-header-search" action={`/${locale}/search`} method="get" role="search">
          <label className="visually-hidden" htmlFor={`store-search-${locale}`}>
            {books('searchPlaceholder')}
          </label>
          <input
            id={`store-search-${locale}`}
            autoComplete="off"
            maxLength={100}
            name="q"
            placeholder={books('searchPlaceholder')}
            type="search"
          />
          <button type="submit" aria-label={books('searchSubmit')}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 4.5 4.5" />
            </svg>
          </button>
        </form>

        <div className="header-actions">
          <SocialLinks />
          <Link className="utility-icon account-icon" href={`/${locale}/account`} aria-label={t('accountLink')}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <circle cx="12" cy="8" r="3.3" />
              <path d="M5 20c.5-3.5 3.2-5.8 7-5.8s6.5 2.3 7 5.8" />
            </svg>
          </Link>
          <CartLink locale={locale} label={t('cartLink')} />
          <LocaleSwitcher locale={locale} />
        </div>
      </header>
    </div>
  );
}
