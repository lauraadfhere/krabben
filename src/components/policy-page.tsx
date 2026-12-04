import {StoreHeader} from '@/components/store-header';

export function PolicyPage({
  locale,
  title,
  intro,
  draftNotice,
  sections
}: {
  locale: string;
  title: string;
  intro: string;
  draftNotice: string;
  sections: Array<{title: string; body: string}>;
}) {
  return (
    <>
      <StoreHeader locale={locale} />
      <main className="portal-page policy-page">
        <article className="policy-content">
          <p className="portal-eyebrow">{draftNotice}</p>
          <h1>{title}</h1>
          <p className="policy-intro">{intro}</p>
          {sections.map((section) => (
            <section key={section.title}>
              <h2>{section.title}</h2>
              <p>{section.body}</p>
            </section>
          ))}
        </article>
      </main>
    </>
  );
}
