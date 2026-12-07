import type {Metadata} from 'next';
import Image from 'next/image';
import Link from 'next/link';
import {AppwriteException, Query} from 'node-appwrite';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {StoreHeader} from '@/components/store-header';
import {
  appwriteConfig,
  AppwriteConfigurationError,
  createAdminDatabases
} from '@/lib/appwrite/server';
import {bundleVideoEmbedUrl, normalizeBundleVideoUrl, sanitizeBundleContent} from '@/lib/bundle-content';
import {createPageMetadata} from '@/lib/seo';
import {coverImageUrl, type BookDocument, type BookGroupDocument} from '@/lib/store/types';

type BundlePageProps = {params: Promise<{locale: string; groupId: string}>};

async function getPublishedBundle(groupId: string) {
  try {
    const databases = createAdminDatabases();
    const group = await databases.getDocument<BookGroupDocument>(
      appwriteConfig.databaseId,
      appwriteConfig.bookGroupsCollectionId,
      groupId
    );
    if (group.kind !== 'bundle' || group.status !== 'published') return null;
    const result = await databases.listDocuments<BookDocument>(
      appwriteConfig.databaseId,
      appwriteConfig.booksCollectionId,
      [Query.equal('$id', group.bookIds), Query.equal('status', ['published']), Query.limit(30)]
    );
    const booksById = new Map(result.documents.map((book) => [book.$id, book]));
    const books = group.bookIds.flatMap((id) => {
      const book = booksById.get(id);
      return book ? [book] : [];
    });
    return books.length === group.bookIds.length ? {group, books} : null;
  } catch (error) {
    if (error instanceof AppwriteException && error.code === 404) return null;
    if (error instanceof AppwriteConfigurationError ||
      error instanceof AppwriteException && error.code === 401) {
      return null;
    }
    throw error;
  }
}

export async function generateMetadata({params}: BundlePageProps): Promise<Metadata> {
  const {locale, groupId} = await params;
  const t = await getTranslations({locale, namespace: 'BundlePage'});
  const bundle = await getPublishedBundle(groupId);
  return createPageMetadata({
    locale,
    path: `/bundles/${encodeURIComponent(groupId)}`,
    title: bundle?.group.name ?? t('notFound'),
    description: bundle?.group.description ?? t('notFound'),
    keywords: bundle ? [bundle.group.name, 'book bundle', 'Krabben Books'] : ['Krabben Books'],
    index: bundle !== null
  });
}

export default async function BundlePage({params}: BundlePageProps) {
  const {locale, groupId} = await params;
  setRequestLocale(locale);
  const [bundle, t] = await Promise.all([
    getPublishedBundle(groupId),
    getTranslations('BundlePage')
  ]);
  if (!bundle) notFound();

  const safeHtml = sanitizeBundleContent(bundle.group.contentHtml ?? '') ?? '';
  const safeVideoUrl = normalizeBundleVideoUrl(bundle.group.videoUrl) ?? '';
  const embedUrl = safeVideoUrl ? bundleVideoEmbedUrl(safeVideoUrl) : null;
  const isVideoEmbed = Boolean(embedUrl && new URL(embedUrl).hostname !== 'res.cloudinary.com');

  return (
    <>
      <StoreHeader locale={locale} />
      <main className="bundle-store-page">
        <nav className="bundle-breadcrumb" aria-label={t('breadcrumb')}>
          <Link href={`/${locale}`}>{t('home')}</Link>
          <span aria-hidden="true">/</span>
          <span>{bundle.group.name}</span>
        </nav>
        <article className="bundle-store-content">
          <header className="bundle-store-heading">
            {bundle.group.coverUrl && (
              <Image
                className="bundle-store-cover"
                src={bundle.group.coverUrl}
                alt=""
                width={960}
                height={640}
                priority
                unoptimized
              />
            )}
            <div>
              <p className="bundle-store-kind">{t('bundle')}</p>
              <h1>{bundle.group.name}</h1>
              <p className="bundle-store-summary">{bundle.group.description}</p>
            </div>
          </header>

          {embedUrl && (
            <section className="bundle-store-video" aria-labelledby="bundle-video-title">
              <h2 id="bundle-video-title">{t('video')}</h2>
              {isVideoEmbed ? (
                <iframe
                  src={embedUrl}
                  title={`${bundle.group.name}: ${t('video')}`}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <video controls playsInline preload="metadata">
                  <source src={embedUrl} />
                </video>
              )}
            </section>
          )}

          {safeHtml && (
            <section
              className="bundle-store-rich-content"
              aria-label={t('content')}
              dangerouslySetInnerHTML={{__html: safeHtml}}
            />
          )}

          <section className="bundle-store-books" aria-labelledby="bundle-books-title">
            <h2 id="bundle-books-title">{t('includedBooks')}</h2>
            <ul>
              {bundle.books.map((book) => (
                <li key={book.$id}>
                  <Link href={`/${locale}/books/${encodeURIComponent(book.$id)}`}>
                    <Image
                      src={book.coverUrl || coverImageUrl(
                        book.coverFileId,
                        appwriteConfig.endpoint,
                        appwriteConfig.projectId,
                        appwriteConfig.bookCoversBucketId
                      )}
                      alt=""
                      width={100}
                      height={145}
                      unoptimized
                    />
                    <span>
                      <strong>{book.title}</strong>
                      <small>{book.author}</small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </article>
      </main>
    </>
  );
}
