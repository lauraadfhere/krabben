import type {Metadata} from 'next';
import {ContactForm} from '@/components/catalog/forms';
import {InfoPage, infoMetadata} from '@/components/catalog/info-page';

type PageProps = {
  params: Promise<{locale: string}>;
  searchParams: Promise<{topic?: string; page?: string}>;
};

export const instant = false;

export async function generateMetadata({params}: PageProps): Promise<Metadata> {
  return infoMetadata((await params).locale, 'contact', '/contact');
}

export default async function ContactPage({params, searchParams}: PageProps) {
  const [{locale}, query] = await Promise.all([params, searchParams]);
  const page = query.page?.startsWith('https://') ? query.page.slice(0, 2048) : undefined;
  return (
    <InfoPage locale={locale} infoKey="contact">
      <ContactForm locale={locale} initialTopic={query.topic} initialPage={page} />
    </InfoPage>
  );
}
