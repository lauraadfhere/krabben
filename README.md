# Krabben

A multilingual Next.js application using the App Router, TypeScript, and
[next-intl](https://next-intl.dev/). English (`en`), French (`fr`), and Arabic
(`ar`) are supported. Arabic pages use right-to-left layout.

The homepage storefront styling follows the existing WordPress reference. Its
Krabben Books logo is served from `public/krabben-books-horizontal.png`.

## Appwrite setup

Copy `.env.example` to `.env.local` and set your project settings. Keep the
server API key private: `.env.local` is gitignored, and the key is never sent
to the browser.

The setup key needs the `databases`, `collections`, `attributes`, `indexes`,
`documents`, `buckets`, and `files` read/write scopes. To grant administrator
access, also add `users.read` and `users.write`. Run the idempotent setup to
create the books, orders, reviews, bundle/series, and site-settings collections
and indexes, plus public-cover and private-ebook storage buckets:

```bash
npm run appwrite:setup
```

Books store a format (`ebook` or `paperback`), localized language code, ISBN,
optional page count and direct video URL, price in EUR cents, publication
status, stock, categories, cover file ID, and private ebook file ID. Run
`npm run appwrite:setup` to add the optional page-count and video URL attributes
to an existing Appwrite database. Each book can also include up to eight additional
gallery images, uploaded from the admin inventory form and displayed beside
the cover; customers can open any image in the full-size viewer. Run
`npm run appwrite:setup` to add the gallery attribute before uploading images
to an existing Appwrite project. They can also have up to eight labeled HTTPS
purchase links, for example Amazon marketplace and Kobo listings. When retailer
links are set, the book page offers those destinations instead of adding the
book to the local cart; checkout also rejects those books if they remain in an
older cart. Retailer-only books can leave their local price blank.

Visitors can leave one review per published book without an account. New
reviews are pending until a store administrator approves them; only approved
reviews are shown publicly. Administrators can create published bundles or
series from two or more published books. Those groups are displayed on each
member book's detail page. The admin dashboard stores the YouTube and LinkedIn
header URLs in `site-settings`; use `#` to leave either link unset. Customers
can update their display name and upload a profile photo from their account;
profile photos are stored in Cloudinary. Administrators can upload a favicon in
the admin Settings page; its Cloudinary URL is stored in `site-settings` and
served to the storefront through the dynamic `/api/site-icon` route. Run
`npm run appwrite:setup` to add the optional `faviconUrl` attribute to an
existing Appwrite project.

Order lines retain the purchased book title and price.
Digital downloads are delivered through an authenticated endpoint only after
the customer's order is marked paid, processing, or fulfilled.

The customer cart is stored in the browser, but checkout reloads published
books from Appwrite and calculates prices and stock on the server. Submitting
checkout creates a pending order request only: it does not charge or reserve
inventory. The store must confirm shipping and payment separately before
fulfilment. The privacy, terms, and shipping/returns pages contain starter
copy and must be reviewed and completed by the store owner before launch.

When Appwrite configuration is missing during local development, the public
catalog shows a clearly labeled set of non-purchasable sample books so the UI
can be previewed. This fallback is disabled in production and does not create
or save records in Appwrite.

Register a customer account at `/<locale>/account/access`. To grant an existing
customer store-admin access, run:

```bash
npm run appwrite:grant-admin -- reader@example.com
```

This adds the server-controlled `storeadmin` user label. Only users with that
label can access `/<locale>/admin` or the admin APIs. Payment processing is
not configured; an administrator must update order statuses after payment is
verified externally.

To import starter books from your local BOOKSONLINE folder, set
`BOOKSONLINE_SOURCE_DIR` and `CLOUDINARY_URL` in `.env.local`, configure the
Appwrite API key, and run `npm run appwrite:seed-catalog` after
`npm run appwrite:setup`. The import is idempotent, stores book covers in
Cloudinary and ebook files in Appwrite, and creates three ebooks plus the Garden
Notes paperback as unpublished drafts with no price or stock set; review each
item and set its price before publishing.

## Cloudinary media library

Set `CLOUDINARY_URL` in the ignored `.env.local` file using the URL from your
Cloudinary console. The Cloudinary API secret must stay server-side; never add
it to a `NEXT_PUBLIC_` variable. Restart the dev server after changing the
environment file.

Users must sign in through the Appwrite admin page and have the
`storeadmin` label to use `/<locale>/admin/media`. The media library stores
JPG, PNG, WebP, GIF, AVIF, and HEIC images in the `krabben-media/` Cloudinary
folder, up to 10 MB per image. The Cloudinary API credentials need permission
to upload, list, and delete assets. New book cover uploads from the admin
inventory are stored in Cloudinary; private ebook files remain in Appwrite.

## Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The default locale is
English, and locale-prefixed pages are available at `/en`, `/fr`, and `/ar`.

## Domain and search indexing

Set `SITE_URL` in `.env.local` and in the production hosting environment to
the public HTTPS origin (currently `https://krabben.co.uk`). It drives localized
canonical URLs, language alternates, Open Graph/Twitter metadata, `/robots.txt`,
and `/sitemap.xml`. Point the domain's DNS records at the hosting provider and
enable HTTPS there; those domain and certificate settings are managed outside
this repository.

```bash
npm run lint
npm run build
npm start
```

## Add a language

1. Add its locale code to `locales` in `src/i18n/routing.ts`.
2. Create `messages/<locale>.json` with the same message keys as the other
   translation files.
3. Add the language's display name to `localeNames` in
   `src/components/locale-switcher.tsx`.
4. Set `dir="rtl"` for right-to-left languages in
   `src/app/[locale]/layout.tsx`.

Translations are loaded in `src/i18n/request.ts`. Add page content under the
appropriate namespace in each message file, then access it in Server
Components with `getTranslations` from `next-intl/server`.
