import {getTranslations, setRequestLocale} from 'next-intl/server';
import {PolicyPage} from '@/components/policy-page';

export type StorePolicySlug = 'privacy' | 'terms' | 'shipping-returns';

export async function StorePolicyRoute({
  locale,
  policy
}: {
  locale: string;
  policy: StorePolicySlug;
}) {
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'Policies'});

  return (
    <PolicyPage
      locale={locale}
      title={t(`${policy}.title`)}
      intro={t(`${policy}.intro`)}
      draftNotice={t('draftNotice')}
      sections={t.raw(`${policy}.sections`) as Array<{title: string; body: string}>}
    />
  );
}
