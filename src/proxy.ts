import {NextRequest, NextResponse} from 'next/server';
import createMiddleware from 'next-intl/middleware';
import {routing} from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

// The catalog browser supersedes the old /search page. Redirect it
// permanently, keeping only the parameters the catalog understands.
const catalogParams = new Set([
  'q', 'type', 'format', 'category', 'language', 'publisher', 'author',
  'interior', 'binding', 'level', 'age', 'sort', 'page'
]);
const searchPattern = new RegExp(`^/(${routing.locales.join('|')})/search/?$`);

export default function proxy(request: NextRequest) {
  const match = searchPattern.exec(request.nextUrl.pathname);
  if (match) {
    const target = request.nextUrl.clone();
    target.pathname = `/${match[1]}/catalog`;
    for (const key of [...target.searchParams.keys()]) {
      if (!catalogParams.has(key)) target.searchParams.delete(key);
    }
    return NextResponse.redirect(target, 308);
  }
  return intlMiddleware(request);
}

export const config = {
  matcher: '/((?!api|go/|trpc|_next|_vercel|.*\\..*).*)'
};
