import {AppwriteException, Query} from 'node-appwrite';
import {
  AppwriteConfigurationError,
  createAdminDatabases,
  appwriteConfig
} from '@/lib/appwrite/server';
import {parseRetailerLinks} from '@/lib/store/types';
import {demoBooks} from '@/lib/store/demo-books';
import type {BookDocument} from '@/lib/store/types';

export async function GET() {
  try {
    const result = await createAdminDatabases().listDocuments<BookDocument>(
      appwriteConfig.databaseId,
      appwriteConfig.booksCollectionId,
      [
        Query.equal('status', ['published']),
        Query.orderDesc('$createdAt'),
        Query.limit(48)
      ]
    );
    return Response.json({
      books: result.documents.map((book) => ({
        $id: book.$id,
        title: book.title,
        author: book.author,
        format: book.format,
        description: book.description,
        coverFileId: book.coverFileId,
        coverUrl: book.coverUrl ?? '',
        priceMinor: book.priceMinor,
        pricePending: book.priceMinor <= 0 && parseRetailerLinks(book.retailerLinks).length === 0,
        currency: book.currency,
        isbn: book.isbn ?? '',
        pageCount: book.pageCount,
        videoUrl: book.videoUrl ?? '',
        stockQuantity: book.stockQuantity,
        categories: book.categories,
        retailerLinks: parseRetailerLinks(book.retailerLinks),
        galleryFileIds: book.galleryFileIds ?? [],
        featured: book.featured,
        isDemo: false
      })),
    });
  } catch (error) {
    if (error instanceof AppwriteConfigurationError) {
      if (process.env.NODE_ENV === 'development') {
        return Response.json({books: demoBooks});
      }
      return Response.json(
        {error: 'The store is not configured. Add the Appwrite server API key to .env.local.'},
        {status: 503}
      );
    }
    if (error instanceof AppwriteException && error.code === 401) {
      return Response.json(
        {error: 'The store database is not configured. Check the Appwrite API key scopes.'},
        {status: 503}
      );
    }
    throw error;
  }
}
