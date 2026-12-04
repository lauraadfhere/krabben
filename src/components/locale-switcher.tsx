import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {routing} from '@/i18n/routing';

type LocaleSwitcherProps = {
  locale: string;
};

export async function LocaleSwitcher({locale}: LocaleSwitcherProps) {
  const t = await getTranslations('HomePage');
  const localeNames = {
    en: 'english',
    fr: 'french',
    ar: 'arabic'
  } as const;

  return (
    <nav className="language-switcher" aria-label={t('languageLabel')}>
      {routing.locales.map((availableLocale) => (
        <Link
          key={availableLocale}
          className="language-link"
          href="/"
          locale={availableLocale}
          aria-label={t(localeNames[availableLocale])}
          aria-current={locale === availableLocale ? 'page' : undefined}
          lang={availableLocale}
        >
          {availableLocale === 'ar' ? 'عربي' : availableLocale.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}
