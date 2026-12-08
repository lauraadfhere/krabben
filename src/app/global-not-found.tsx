import type {Metadata} from 'next';
import Image from 'next/image';
import Link from 'next/link';
import './globals.css';

export const metadata: Metadata = {
  title: {absolute: '404 | Krabben Books'},
  robots: {index: false, follow: true}
};

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body id="top">
        <header className="store-header-wrap">
          <div className="page-width not-found-header">
            <Link href="/en" aria-label="Krabben Books home">
              <Image
                src="/krabben-books-horizontal.png"
                alt="Krabben Books"
                width={7880}
                height={1865}
                sizes="190px"
                unoptimized
                priority
              />
            </Link>
            <Link className="not-found-header-link" href="/en/catalog">
              Browse the collection
            </Link>
          </div>
        </header>
        <main className="page-width not-found-page">
          <p className="not-found-code" aria-hidden="true">404</p>
          <h1>We couldn&apos;t find that page</h1>
          <p className="not-found-description">
            The page may have moved or the address may be incorrect. Try the collection or return to the homepage.
          </p>
          <div className="not-found-actions">
            <Link className="not-found-primary" href="/en">Back to the homepage</Link>
            <Link className="not-found-secondary" href="/en/catalog">Browse the collection</Link>
          </div>
        </main>
      </body>
    </html>
  );
}
