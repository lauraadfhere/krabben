import {cacheLife, cacheTag} from 'next/cache';
import {AppwriteException} from 'node-appwrite';
import {AppwriteConfigurationError, appwriteConfig, createAdminDatabases} from '@/lib/appwrite/server';
import {apiError, CATALOG_CACHE_TAG} from '@/lib/catalog/server';
import {isDocumentId} from '@/lib/catalog/validation';
import {sanitizeRichContent} from '@/lib/rich-content';
import type {BookDocument} from '@/lib/store/types';

type Params = {params: Promise<{bookId: string}>};

async function loadSample(bookId: string) {
  'use cache';
  cacheTag(CATALOG_CACHE_TAG);
  cacheLife('hours');
  try {
    const book = await createAdminDatabases().getDocument<BookDocument>(
      appwriteConfig.databaseId, appwriteConfig.booksCollectionId, bookId
    );
    if (book.status !== 'published' || !book.sampleHtml || !book.samplePermission || book.samplePermission === 'none') {
      return null;
    }
    return {
      title: book.title,
      author: book.author,
      language: book.language,
      html: sanitizeRichContent(book.sampleHtml, {maxLength: 100000}) ?? ''
    };
  } catch (error) {
    if (error instanceof AppwriteConfigurationError || error instanceof AppwriteException) return null;
    throw error;
  }
}

/** Rights-cleared preview for the in-browser sample reader. */
export async function GET(_request: Request, {params}: Params) {
  const {bookId} = await params;
  if (!isDocumentId(bookId)) return apiError(400, 'invalid_id', 'Invalid product identifier.');
  const sample = await loadSample(bookId);
  if (!sample?.html) return apiError(404, 'no_sample', 'No sample is available for this product.');
  return Response.json(sample, {headers: {'Cache-Control': 'public, max-age=300, s-maxage=3600'}});
}
