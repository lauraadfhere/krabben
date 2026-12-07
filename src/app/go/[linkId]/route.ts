import {after} from 'next/server';
import {AppwriteException, type Models} from 'node-appwrite';
import {routing} from '@/i18n/routing';
import {AppwriteConfigurationError, appwriteConfig, createAdminDatabases} from '@/lib/appwrite/server';
import {entityCollectionId} from '@/lib/catalog/admin';
import {
  clientKey,
  rateLimit,
  recordAnalyticsEvent,
  referrerCategory
} from '@/lib/catalog/server';
import {hostMatchesDomains, isDocumentId} from '@/lib/catalog/validation';
import type {BookDocument} from '@/lib/store/types';

type Doc = Models.Document & Record<string, unknown>;
type Params = {params: Promise<{linkId: string}>};

function unavailable(request: Request): Response {
  const requested = new URL(request.url).searchParams.get('l') ?? '';
  const locale = (routing.locales as readonly string[]).includes(requested) ? requested : routing.defaultLocale;
  return new Response(null, {
    status: 302,
    headers: {
      Location: new URL(`/${locale}/link-unavailable`, request.url).toString(),
      'Cache-Control': 'no-store'
    }
  });
}

/**
 * Safe outbound provider redirect. The destination is never taken from the
 * request: it is loaded by opaque link ID and verified against the product
 * status, provider status and the provider's allow-listed domains.
 */
export async function GET(request: Request, {params}: Params) {
  const {linkId} = await params;
  if (!isDocumentId(linkId)) return unavailable(request);

  let destination: URL;
  let link: Doc;
  try {
    const databases = createAdminDatabases();
    link = await databases.getDocument<Doc>(appwriteConfig.databaseId, entityCollectionId('provider-links'), linkId);
    if (link.linkStatus !== 'active' && link.linkStatus !== 'needs_review') return unavailable(request);

    const [provider, book] = await Promise.all([
      databases.getDocument<Doc>(appwriteConfig.databaseId, entityCollectionId('providers'), link.providerId as string),
      databases.getDocument<BookDocument>(appwriteConfig.databaseId, appwriteConfig.booksCollectionId, link.bookId as string)
    ]);
    if (provider.status !== 'active' || book.status !== 'published') return unavailable(request);

    destination = new URL(link.destinationUrl as string);
    if (
      destination.protocol !== 'https:' ||
      destination.username || destination.password ||
      !hostMatchesDomains(destination.hostname, (provider.allowedDomains as string[]) ?? [])
    ) {
      console.error('Blocked an outbound link that is not on its provider allow-list.', {linkId});
      return unavailable(request);
    }
  } catch (error) {
    if (error instanceof AppwriteConfigurationError || error instanceof AppwriteException) {
      return unavailable(request);
    }
    throw error;
  }

  // Count the click without blocking the redirect. Bots and floods are not counted.
  const userAgent = request.headers.get('user-agent') ?? '';
  const likelyBot = /bot|crawl|spider|slurp|preview|facebookexternalhit|monitor/i.test(userAgent);
  if (!likelyBot && rateLimit(`go:${clientKey(request)}`, 30, 60_000)) {
    after(() => recordAnalyticsEvent({
      type: 'outbound_click',
      bookId: link.bookId as string,
      editionId: (link.editionId as string) || undefined,
      providerId: link.providerId as string,
      providerLinkId: link.$id,
      referrerCategory: referrerCategory(request),
      consentState: 'not-required'
    }));
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: destination.toString(),
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Robots-Tag': 'noindex, nofollow'
    }
  });
}
