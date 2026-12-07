import {getTranslations, setRequestLocale} from 'next-intl/server';
import {PolicyPage} from '@/components/policy-page';
import {getPolicyContent, type PolicySlug} from '@/lib/policy-content';

export type StorePolicySlug = PolicySlug;

export async function StorePolicyRoute({
  locale,
  policy
}: {
  locale: string;
  policy: StorePolicySlug;
}) {
  setRequestLocale(locale);
  const [t, content] = await Promise.all([
    getTranslations({locale, namespace: 'Policies'}),
    getPolicyContent(locale, policy)
  ]);

  return (
    <PolicyPage
      locale={locale}
      title={content.title}
      intro={content.intro}
      draftNotice={t('draftNotice')}
      contentHtml={content.contentHtml}
    />
  );
}
