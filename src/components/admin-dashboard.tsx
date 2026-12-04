'use client';

import Image from 'next/image';
import {FormEvent, useEffect, useRef, useState} from 'react';
import type {
  BookDocument,
  BookGroupDocument,
  BookReviewDocument,
  OrderDocument,
  OrderStatus
} from '@/lib/store/types';
import {
  coverImageUrl,
  parseRetailerLinkLines,
  parseRetailerLinks
} from '@/lib/store/types';
import {SignOutButton} from '@/components/auth-form';

type AdminMessages = {
  title: string;
  dashboardNavigation: string;
  greeting: string;
  signOut: string;
  backToStore: string;
  mediaLibrary: string;
  settings: string;
  search: string;
  closeSearch: string;
  searchLabel: string;
  searchPlaceholder: string;
  searchHint: string;
  searchNoResults: string;
  inventory: string;
  orders: string;
  reviews: string;
  bookGroups: string;
  socialLinks: string;
  socialLinksHint: string;
  youtubeUrl: string;
  linkedinUrl: string;
  saveSocialLinks: string;
  loadingSocialLinks: string;
  savingSocialLinks: string;
  socialLinksSaved: string;
  socialLinksError: string;
  addBook: string;
  bookTitle: string;
  author: string;
  format: string;
  bookType: string;
  book: string;
  notebook: string;
  coloringBook: string;
  practicalBook: string;
  activityBook: string;
  other: string;
  ebook: string;
  paperback: string;
  description: string;
  price: string;
  retailerPriceManaged: string;
  retailerPriceHint: string;
  isbn: string;
  pageCount: string;
  language: string;
  categories: string;
  stock: string;
  cover: string;
  collectionCoverHint: string;
  videoUrl: string;
  videoUrlHint: string;
  editBook: string;
  bookUpdated: string;
  galleryImages: string;
  galleryImagesHint: string;
  galleryLimit: string;
  galleryImagesAdded: string;
  uploadingGallery: string;
  ebookFile: string;
  publishing: string;
  draft: string;
  published: string;
  featured: string;
  saveBook: string;
  savingBook: string;
  noBooks: string;
  noOrders: string;
  customer: string;
  total: string;
  status: string;
  tryAgain: string;
  fileError: string;
  bookAdded: string;
  publishedSummary: string;
  pendingSummary: string;
  totalInventory: string;
  retailerOptions: string;
  retailerOptionsHint: string;
  createGroup: string;
  groupName: string;
  groupKind: string;
  bundle: string;
  series: string;
  groupDescription: string;
  groupBooks: string;
  groupCreated: string;
  noGroups: string;
  createGroupButton: string;
  savingGroup: string;
  reviewModeration: string;
  noReviews: string;
  approveReview: string;
  rejectReview: string;
  reviewPending: string;
  reviewApproved: string;
  reviewRejected: string;
};

type AdminDashboardProps = {
  locale: string;
  appwrite: {
    endpoint: string;
    projectId: string;
    bookCoversBucketId: string;
  };
  userName: string;
  books: BookDocument[];
  groups: BookGroupDocument[];
  reviews: BookReviewDocument[];
  orders: OrderDocument[];
  messages: AdminMessages;
};

const orderStatuses: OrderStatus[] = [
  'pending',
  'paid',
  'processing',
  'shipped',
  'fulfilled',
  'cancelled',
  'refunded'
];

const bookTypes = ['books', 'notebook', 'coloring-books', 'practical-books', 'activity-books', 'other'] as const;
type BookType = typeof bookTypes[number];

function categoriesForType(type: string, value: string) {
  const categories = value.split(',').map((category) => category.trim()).filter(Boolean);
  const selectedType = bookTypes.includes(type as BookType) && type !== 'other' ? type : '';
  return [...new Set([selectedType, ...categories].filter(Boolean))];
}

function extraCategories(categories: string[] = []) {
  return categories.filter((category) => !bookTypes.includes(category as BookType)).join(', ');
}

export function AdminDashboard({
  locale,
  appwrite,
  userName,
  books: startingBooks,
  groups: startingGroups,
  reviews: startingReviews,
  orders: startingOrders,
  messages
}: AdminDashboardProps) {
  const [books, setBooks] = useState(startingBooks);
  const [groups, setGroups] = useState(startingGroups);
  const [reviews, setReviews] = useState(startingReviews);
  const [orders, setOrders] = useState(startingOrders);
  const [isSaving, setIsSaving] = useState(false);
  const [savingBookDetailsId, setSavingBookDetailsId] = useState<string | null>(null);
  const [isSavingGroup, setIsSavingGroup] = useState(false);
  const [uploadingGalleryBookId, setUploadingGalleryBookId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');
  const [socialLinks, setSocialLinks] = useState({youtubeUrl: '#', linkedinUrl: '#'});
  const [socialLinksState, setSocialLinksState] = useState<'loading' | 'ready' | 'saving' | 'saved' | 'error'>('loading');
  const [isAdminSearchOpen, setIsAdminSearchOpen] = useState(false);
  const [adminSearchQuery, setAdminSearchQuery] = useState('');
  const adminSearchInputRef = useRef<HTMLInputElement>(null);
  const publishedBooks = books.filter((book) => book.status === 'published').length;
  const pendingOrders = orders.filter((order) => order.status === 'pending').length;
  const adminSearchItems = [
    {label: messages.inventory, href: `/${locale}/admin#inventory`},
    {label: messages.socialLinks, href: `/${locale}/admin#social-links`},
    {label: messages.orders, href: `/${locale}/admin#orders`},
    {label: messages.bookGroups, href: `/${locale}/admin#book-groups`},
    {label: messages.reviews, href: `/${locale}/admin#review-moderation`},
    {label: messages.mediaLibrary, href: `/${locale}/admin/media`},
    {label: messages.settings, href: `/${locale}/admin/settings`}
  ];
  const matchingAdminSearchItems = adminSearchQuery.trim()
    ? adminSearchItems.filter((item) => item.label.toLowerCase().includes(adminSearchQuery.trim().toLowerCase()))
    : [];

  useEffect(() => {
    if (isAdminSearchOpen) adminSearchInputRef.current?.focus();
  }, [isAdminSearchOpen]);

  function submitAdminSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const firstResult = matchingAdminSearchItems[0];
    if (firstResult) window.location.assign(firstResult.href);
  }

  useEffect(() => {
    let active = true;
    fetch('/api/admin/social-links')
      .then(async (response) => {
        if (!response.ok) throw new Error('Social settings are unavailable.');
        return response.json() as Promise<{youtubeUrl: string; linkedinUrl: string}>;
      })
      .then((result) => {
        if (!active) return;
        setSocialLinks(result);
        setSocialLinksState('ready');
      })
      .catch(() => {
        if (active) setSocialLinksState('error');
      });

    return () => {
      active = false;
    };
  }, []);

  async function uploadFile(file: File, kind: 'cover' | 'ebook'): Promise<string> {
    const formData = new FormData();
    formData.set('file', file);
    formData.set('kind', kind);

    const response = await fetch('/api/admin/files', {method: 'POST', body: formData});
    const result = await response.json() as {fileId?: string; error?: string};
    if (!response.ok || !result.fileId) throw new Error(result.error ?? messages.fileError);
    return result.fileId;
  }

  async function uploadCover(file: File): Promise<string> {
    const formData = new FormData();
    formData.set('file', file);

    const response = await fetch('/api/admin/media', {method: 'POST', body: formData});
    const result = await response.json() as {asset?: {url?: string}; error?: string};
    if (!response.ok || !result.asset?.url) throw new Error(result.error ?? messages.fileError);
    return result.asset.url;
  }

  async function saveSocialLinks(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSocialLinksState('saving');
    try {
      const response = await fetch('/api/admin/social-links', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(socialLinks)
      });
      if (!response.ok) throw new Error(messages.socialLinksError);
      const result = await response.json() as {youtubeUrl: string; linkedinUrl: string};
      setSocialLinks(result);
      setSocialLinksState('saved');
    } catch {
      setSocialLinksState('error');
    }
  }

  async function addBook(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');
    setNotice('');
    setIsSaving(true);
    const form = event.currentTarget;
    const data = new FormData(form);

    try {
      const cover = data.get('cover');
      const ebookFile = data.get('ebookFile');
      const galleryFiles = data.getAll('galleryImages').filter(
        (file): file is File => file instanceof File && file.size > 0
      );
      if (galleryFiles.length > 8) throw new Error(messages.galleryLimit);
      const coverUrl = cover instanceof File && cover.size > 0
        ? await uploadCover(cover)
        : '';
      const ebookFileId = ebookFile instanceof File && ebookFile.size > 0
        ? await uploadFile(ebookFile, 'ebook')
        : '';
      const galleryFileIds: string[] = [];
      for (const file of galleryFiles) {
        galleryFileIds.push(await uploadFile(file, 'cover'));
      }
      const response = await fetch('/api/admin/books', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          title: data.get('title'),
          author: data.get('author'),
          format: data.get('format'),
          description: data.get('description'),
          price: data.get('price'),
          isbn: data.get('isbn'),
          pageCount: data.get('pageCount'),
          videoUrl: data.get('videoUrl'),
          language: data.get('language'),
          categories: categoriesForType(
            String(data.get('bookType') ?? 'books'),
            String(data.get('categories') ?? '')
          ).join(','),
          stockQuantity: data.get('stockQuantity'),
          retailerLinks: parseRetailerLinkLines(String(data.get('retailerLinks') ?? '')),
          coverUrl,
          galleryFileIds,
          ebookFileId,
          status: data.get('status'),
          featured: data.get('featured') === 'on'
        })
      });
      const result = await response.json() as {book?: BookDocument; error?: string};
      if (!response.ok || !result.book) throw new Error(result.error ?? messages.tryAgain);
      setBooks((current) => [result.book!, ...current]);
      setNotice(messages.bookAdded);
      form.reset();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : messages.tryAgain);
    } finally {
      setIsSaving(false);
    }
  }

  async function updateBookDetails(event: FormEvent<HTMLFormElement>, book: BookDocument) {
    event.preventDefault();
    setFormError('');
    setNotice('');
    setSavingBookDetailsId(book.$id);
    const form = event.currentTarget;
    const data = new FormData(form);

    try {
      const cover = data.get('cover');
      const coverUrl = cover instanceof File && cover.size > 0
        ? await uploadCover(cover)
        : undefined;
      const response = await fetch(`/api/admin/books/${encodeURIComponent(book.$id)}`, {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          title: data.get('title'),
          author: data.get('author'),
          format: data.get('format'),
          description: data.get('description'),
          isbn: data.get('isbn'),
          pageCount: data.get('pageCount') || undefined,
          videoUrl: data.get('videoUrl'),
          categories: categoriesForType(
            String(data.get('bookType') ?? 'other'),
            String(data.get('categories') ?? '')
          ).join(','),
          ...(coverUrl ? {coverUrl} : {})
        })
      });
      const result = await response.json() as {book?: BookDocument; error?: string};
      if (!response.ok || !result.book) throw new Error(result.error ?? messages.tryAgain);
      setBooks((current) => current.map((item) => item.$id === book.$id ? result.book! : item));
      setNotice(messages.bookUpdated);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : messages.tryAgain);
    } finally {
      setSavingBookDetailsId(null);
    }
  }

  async function addGalleryImages(bookId: string, files: FileList | null, input: HTMLInputElement) {
    const selectedFiles = Array.from(files ?? []).filter((file) => file.size > 0);
    if (selectedFiles.length === 0) return;

    const book = books.find((item) => item.$id === bookId);
    if (!book) return;
    if ((book.galleryFileIds?.length ?? 0) + selectedFiles.length > 8) {
      setFormError(messages.galleryLimit);
      input.value = '';
      return;
    }

    setFormError('');
    setNotice('');
    setUploadingGalleryBookId(bookId);
    try {
      const uploadedIds: string[] = [];
      for (const file of selectedFiles) {
        uploadedIds.push(await uploadFile(file, 'cover'));
      }
      const response = await fetch(`/api/admin/books/${encodeURIComponent(bookId)}`, {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          galleryFileIds: [...(book.galleryFileIds ?? []), ...uploadedIds]
        })
      });
      const result = await response.json() as {book?: BookDocument; error?: string};
      if (!response.ok || !result.book) {
        throw new Error(result.error ?? messages.tryAgain);
      }
      setBooks((current) => current.map((item) => (
        item.$id === bookId ? result.book! : item
      )));
      setNotice(messages.galleryImagesAdded);
      input.value = '';
    } catch (error) {
      setFormError(error instanceof Error ? error.message : messages.tryAgain);
    } finally {
      setUploadingGalleryBookId(null);
    }
  }

  async function updateBook(
    bookId: string,
    field: 'status' | 'stockQuantity' | 'priceMinor' | 'retailerLinks',
    value: string
  ) {
    setFormError('');
    const retailerLinks = field === 'retailerLinks'
      ? parseRetailerLinkLines(value)
      : undefined;
    const response = await fetch(`/api/admin/books/${encodeURIComponent(bookId)}`, {
      method: 'PATCH',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        [field]: field === 'retailerLinks'
          ? retailerLinks
          : field === 'stockQuantity'
            ? Number(value)
            : field === 'priceMinor' ? Math.round(Number(value) * 100) : value
      })
    });
    const result = await response.json() as {book?: BookDocument; error?: string};
    if (!response.ok || !result.book) {
      setFormError(result.error ?? messages.tryAgain);
      return;
    }
    setBooks((current) => current.map((book) => (
      book.$id === bookId ? result.book! : book
    )));
  }

  async function addBookGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');
    setNotice('');
    setIsSavingGroup(true);
    const form = event.currentTarget;
    const data = new FormData(form);

    try {
      const response = await fetch('/api/admin/book-groups', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          name: data.get('name'),
          kind: data.get('kind'),
          description: data.get('description'),
          bookIds: data.getAll('bookIds'),
          status: data.get('status')
        })
      });
      const result = await response.json() as {group?: BookGroupDocument; error?: string};
      if (!response.ok || !result.group) {
        throw new Error(result.error ?? messages.tryAgain);
      }
      setGroups((current) => [result.group!, ...current]);
      setNotice(messages.groupCreated);
      form.reset();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : messages.tryAgain);
    } finally {
      setIsSavingGroup(false);
    }
  }

  async function moderateReview(reviewId: string, status: 'approved' | 'rejected') {
    setFormError('');
    const response = await fetch('/api/admin/reviews', {
      method: 'PATCH',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({reviewId, status})
    });
    const result = await response.json() as {review?: BookReviewDocument; error?: string};
    if (!response.ok || !result.review) {
      setFormError(result.error ?? messages.tryAgain);
      return;
    }
    setReviews((current) => current.map((review) => (
      review.$id === reviewId ? result.review! : review
    )));
  }

  async function updateOrder(orderId: string, status: OrderStatus) {
    setFormError('');
    const response = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
      method: 'PATCH',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({status})
    });
    const result = await response.json() as {error?: string};
    if (!response.ok) {
      setFormError(result.error ?? messages.tryAgain);
      return;
    }
    setOrders((current) => current.map((order) => (
      order.$id === orderId ? {...order, status} : order
    )));
  }

  return (
    <main className="portal-page dashboard-page admin-dashboard-page">
      <header className="portal-header admin-topbar">
        <a className="portal-brand-logo admin-brand-logo" href={`/${locale}`} aria-label="Krabben Books">
          <Image
            src="/krabben-books-horizontal.png"
            alt="Krabben Books"
            width={7880}
            height={1865}
            sizes="(max-width: 760px) 155px, 180px"
          />
        </a>
        <nav className="admin-topbar-nav" aria-label={messages.dashboardNavigation}>
          <a aria-current="page" href="#inventory">{messages.inventory}</a>
          <a href="#orders">{messages.orders}</a>
          <a href="#book-groups">{messages.bookGroups}</a>
          <a href="#review-moderation">{messages.reviews}</a>
          <a href={`/${locale}/admin/media`}>{messages.mediaLibrary}</a>
          <a href={`/${locale}/admin/settings`}>{messages.settings}</a>
        </nav>
        <div className="portal-header-actions">
          <div className="admin-header-search">
            <button
              aria-controls="admin-search-panel"
              aria-expanded={isAdminSearchOpen}
              aria-label={isAdminSearchOpen ? messages.closeSearch : messages.search}
              className="admin-search-toggle"
              onClick={() => {
                setAdminSearchQuery('');
                setIsAdminSearchOpen((open) => !open);
              }}
              type="button"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 5 5" />
              </svg>
            </button>
            {isAdminSearchOpen && (
              <div className="admin-search-panel" id="admin-search-panel">
                <form role="search" onSubmit={submitAdminSearch}>
                  <label className="visually-hidden" htmlFor="admin-navigation-search">
                    {messages.searchLabel}
                  </label>
                  <input
                    autoComplete="off"
                    id="admin-navigation-search"
                    onChange={(event) => setAdminSearchQuery(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Escape') {
                        setAdminSearchQuery('');
                        setIsAdminSearchOpen(false);
                      }
                    }}
                    placeholder={messages.searchPlaceholder}
                    ref={adminSearchInputRef}
                    type="search"
                    value={adminSearchQuery}
                  />
                </form>
                {adminSearchQuery.trim() ? (
                  matchingAdminSearchItems.length > 0 ? (
                    <ul className="admin-search-results">
                      {matchingAdminSearchItems.map((item) => (
                        <li key={item.href}>
                          <a
                            href={item.href}
                            onClick={() => setIsAdminSearchOpen(false)}
                          >
                            {item.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="admin-search-message">{messages.searchNoResults}</p>
                  )
                ) : (
                  <p className="admin-search-message">{messages.searchHint}</p>
                )}
              </div>
            )}
          </div>
          <a className="portal-back-link" href={`/${locale}`}>{messages.backToStore}</a>
          <SignOutButton label={messages.signOut} />
        </div>
      </header>

      <section className="dashboard-intro">
        <p className="portal-eyebrow">{messages.title}</p>
        <h1>{messages.greeting.replace('__NAME__', userName)}</h1>
      </section>

      <section className="admin-metric-grid" aria-label={messages.dashboardNavigation}>
        <article className="admin-metric-card">
          <span>{messages.inventory}</span>
          <strong>{books.length}</strong>
          <small>{messages.totalInventory}</small>
        </article>
        <article className="admin-metric-card">
          <span>{messages.published}</span>
          <strong>{publishedBooks}</strong>
          <small>{messages.publishedSummary}</small>
        </article>
        <article className="admin-metric-card admin-metric-card-accent">
          <span>{messages.orders}</span>
          <strong>{pendingOrders}</strong>
          <small>{messages.pendingSummary}</small>
        </article>
      </section>

      <section className="dashboard-section admin-social-settings" id="social-links">
        <h2>{messages.socialLinks}</h2>
        <p>{messages.socialLinksHint}</p>
        <form className="form-grid" onSubmit={saveSocialLinks}>
          <label>
            <span>{messages.youtubeUrl}</span>
            <input
              maxLength={2048}
              onChange={(event) => {
                setSocialLinks((current) => ({...current, youtubeUrl: event.target.value}));
                setSocialLinksState('ready');
              }}
              required
              value={socialLinks.youtubeUrl}
            />
          </label>
          <label>
            <span>{messages.linkedinUrl}</span>
            <input
              maxLength={2048}
              onChange={(event) => {
                setSocialLinks((current) => ({...current, linkedinUrl: event.target.value}));
                setSocialLinksState('ready');
              }}
              required
              value={socialLinks.linkedinUrl}
            />
          </label>
          <div className="admin-social-settings-footer">
            {socialLinksState === 'saved' && <p className="dashboard-notice" role="status">{messages.socialLinksSaved}</p>}
            {socialLinksState === 'error' && <p className="portal-error" role="alert">{messages.socialLinksError}</p>}
            <button
              className="portal-primary-button"
              disabled={socialLinksState === 'loading' || socialLinksState === 'saving'}
              type="submit"
            >
              {socialLinksState === 'loading'
                ? messages.loadingSocialLinks
                : socialLinksState === 'saving'
                  ? messages.savingSocialLinks
                  : messages.saveSocialLinks}
            </button>
          </div>
        </form>
      </section>

      {formError && <p className="portal-error dashboard-alert" role="alert">{formError}</p>}
      {notice && <p className="dashboard-notice" role="status">{notice}</p>}

      <div className="admin-grid">
        <section className="dashboard-section inventory-section" id="inventory">
          <div className="dashboard-section-heading">
            <h2>{messages.inventory}</h2>
            <span className="dashboard-count">{books.length}</span>
          </div>
          <form className="book-admin-form" onSubmit={addBook}>
            <h3>{messages.addBook}</h3>
            <div className="form-grid">
              <label>
                <span>{messages.bookTitle}</span>
                <input name="title" maxLength={256} required />
              </label>
              <label>
                <span>{messages.author}</span>
                <input name="author" maxLength={160} required />
              </label>
              <label>
                <span>{messages.format}</span>
                <select name="format" defaultValue="ebook">
                  <option value="ebook">{messages.ebook}</option>
                  <option value="paperback">{messages.paperback}</option>
                </select>
              </label>
              <label>
                <span>{messages.bookType}</span>
                <select name="bookType" defaultValue="books">
                  <option value="books">{messages.book}</option>
                  <option value="notebook">{messages.notebook}</option>
                  <option value="coloring-books">{messages.coloringBook}</option>
                  <option value="practical-books">{messages.practicalBook}</option>
                  <option value="activity-books">{messages.activityBook}</option>
                  <option value="other">{messages.other}</option>
                </select>
              </label>
              <label>
                <span>{messages.price}</span>
                <input name="price" type="number" min="0" step="0.01" />
                <small className="form-hint">{messages.retailerPriceHint}</small>
              </label>
              <label>
                <span>{messages.language}</span>
                <input name="language" maxLength={16} defaultValue="en" required />
              </label>
              <label>
                <span>{messages.stock}</span>
                <input name="stockQuantity" type="number" min="0" step="1" defaultValue="0" required />
              </label>
              <label>
                <span>{messages.isbn}</span>
                <input name="isbn" maxLength={20} />
              </label>
              <label>
                <span>{messages.pageCount}</span>
                <input name="pageCount" type="number" min="1" max="1000000" step="1" />
              </label>
              <label>
                <span>{messages.categories}</span>
                <input name="categories" maxLength={960} placeholder="Fiction, History" />
              </label>
              <label className="wide-field">
                <span>{messages.videoUrl}</span>
                <input name="videoUrl" type="url" maxLength={2048} />
                <small className="form-hint">{messages.videoUrlHint}</small>
              </label>
              <label className="wide-field">
                <span>{messages.description}</span>
                <textarea name="description" rows={3} maxLength={4000} required />
              </label>
              <label className="wide-field">
                <span>{messages.retailerOptions}</span>
                <textarea
                  name="retailerLinks"
                  rows={3}
                  maxLength={16384}
                  placeholder="Amazon UK | https://…&#10;Kobo | https://…"
                />
                <small className="form-hint">{messages.retailerOptionsHint}</small>
              </label>
              <label>
                <span>{messages.cover}</span>
                <input name="cover" type="file" accept=".jpg,.jpeg,.png,.webp" />
                <small className="form-hint">{messages.collectionCoverHint}</small>
              </label>
              <label className="wide-field">
                <span>{messages.galleryImages}</span>
                <input
                  name="galleryImages"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  multiple
                />
                <small className="form-hint">{messages.galleryImagesHint}</small>
              </label>
              <label>
                <span>{messages.ebookFile}</span>
                <input name="ebookFile" type="file" accept=".pdf,.epub" />
              </label>
              <label>
                <span>{messages.publishing}</span>
                <select name="status" defaultValue="draft">
                  <option value="draft">{messages.draft}</option>
                  <option value="published">{messages.published}</option>
                </select>
              </label>
              <label className="checkbox-field">
                <input name="featured" type="checkbox" />
                <span>{messages.featured}</span>
              </label>
            </div>
            <button className="portal-primary-button form-submit" disabled={isSaving} type="submit">
              {isSaving ? messages.savingBook : messages.saveBook}
            </button>
          </form>

          <div className="dashboard-list">
            {books.length === 0 && <p className="shelf-message">{messages.noBooks}</p>}
            {books.map((book) => (
              <article className="admin-book-entry" key={book.$id}>
                <div className="admin-book-row">
                  {book.coverUrl || book.coverFileId ? (
                    <Image
                      className="admin-book-cover"
                      src={book.coverUrl || coverImageUrl(
                        book.coverFileId,
                        appwrite.endpoint,
                        appwrite.projectId,
                        appwrite.bookCoversBucketId
                      )}
                      alt={`Cover of ${book.title}`}
                      width={56}
                      height={72}
                      unoptimized
                    />
                  ) : <div className="admin-book-cover admin-book-cover-empty" />}
                  <div className="admin-book-info">
                    <strong>{book.title}</strong>
                    <span>{book.author} · {book.format === 'ebook' ? messages.ebook : messages.paperback}</span>
                    <span>
                      {book.retailerLinks?.length && book.priceMinor === 0
                        ? messages.retailerPriceManaged
                        : new Intl.NumberFormat(undefined, {
                          style: 'currency',
                          currency: book.currency
                        }).format(book.priceMinor / 100)}
                    </span>
                  </div>
                  <div className="admin-book-controls">
                    <label className="stock-input">
                      <span className="visually-hidden">{messages.publishing}: {book.title}</span>
                      <select
                        value={book.status}
                        onChange={(event) => updateBook(book.$id, 'status', event.target.value)}
                      >
                        <option value="draft">{messages.draft}</option>
                        <option value="published">{messages.published}</option>
                      </select>
                    </label>
                    {book.format === 'paperback' && (
                      <label className="stock-input">
                        <span className="visually-hidden">{messages.stock}: {book.title}</span>
                        <input
                          aria-label={`${messages.stock}: ${book.title}`}
                          type="number"
                          min="0"
                          step="1"
                          defaultValue={book.stockQuantity}
                          onBlur={(event) => {
                            if (Number(event.target.value) !== book.stockQuantity) {
                              updateBook(book.$id, 'stockQuantity', event.target.value);
                            }
                          }}
                        />
                      </label>
                    )}
                    <label className="stock-input">
                      <span className="visually-hidden">{messages.price}: {book.title}</span>
                      <input
                        aria-label={`${messages.price}: ${book.title}`}
                        type="number"
                        min="0"
                        step="0.01"
                        defaultValue={(book.priceMinor / 100).toFixed(2)}
                        onBlur={(event) => {
                          if (Math.round(Number(event.target.value) * 100) !== book.priceMinor) {
                            updateBook(book.$id, 'priceMinor', event.target.value);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
                <details className="admin-book-edit">
                  <summary>{messages.editBook}</summary>
                  <form className="form-grid" onSubmit={(event) => updateBookDetails(event, book)}>
                    <label>
                      <span>{messages.bookTitle}</span>
                      <input name="title" maxLength={256} defaultValue={book.title} required />
                    </label>
                    <label>
                      <span>{messages.author}</span>
                      <input name="author" maxLength={160} defaultValue={book.author} required />
                    </label>
                    <label>
                      <span>{messages.format}</span>
                      <select name="format" defaultValue={book.format}>
                        <option value="ebook">{messages.ebook}</option>
                        <option value="paperback">{messages.paperback}</option>
                      </select>
                    </label>
                    <label>
                      <span>{messages.bookType}</span>
                      <select name="bookType" defaultValue={bookTypes.find((type) => book.categories.includes(type)) ?? 'other'}>
                        <option value="books">{messages.book}</option>
                        <option value="notebook">{messages.notebook}</option>
                        <option value="coloring-books">{messages.coloringBook}</option>
                        <option value="practical-books">{messages.practicalBook}</option>
                        <option value="activity-books">{messages.activityBook}</option>
                        <option value="other">{messages.other}</option>
                      </select>
                    </label>
                    <label>
                      <span>{messages.isbn}</span>
                      <input name="isbn" maxLength={20} defaultValue={book.isbn ?? ''} />
                    </label>
                    <label>
                      <span>{messages.pageCount}</span>
                      <input name="pageCount" type="number" min="1" max="1000000" step="1" defaultValue={book.pageCount ?? ''} />
                    </label>
                    <label>
                      <span>{messages.categories}</span>
                      <input name="categories" maxLength={960} defaultValue={extraCategories(book.categories)} />
                    </label>
                    <label className="wide-field">
                      <span>{messages.videoUrl}</span>
                      <input name="videoUrl" type="url" maxLength={2048} defaultValue={book.videoUrl ?? ''} />
                      <small className="form-hint">{messages.videoUrlHint}</small>
                    </label>
                    <label className="wide-field">
                      <span>{messages.description}</span>
                      <textarea name="description" rows={3} maxLength={4000} defaultValue={book.description} required />
                    </label>
                    <label className="wide-field">
                      <span>{messages.cover}: {book.title}</span>
                      <input name="cover" type="file" accept=".jpg,.jpeg,.png,.webp" />
                      <small className="form-hint">{messages.collectionCoverHint}</small>
                    </label>
                    <button className="portal-primary-button form-submit" type="submit" disabled={savingBookDetailsId === book.$id}>
                      {savingBookDetailsId === book.$id ? messages.savingBook : messages.saveBook}
                    </button>
                  </form>
                </details>
                <label className="admin-retailer-editor">
                  <span>{messages.retailerOptions}: {book.title}</span>
                  <textarea
                    aria-label={`${messages.retailerOptions}: ${book.title}`}
                    defaultValue={parseRetailerLinks(book.retailerLinks)
                      .map((link) => `${link.label} | ${link.url}`).join('\n')}
                    rows={2}
                    onBlur={(event) => {
                      const value = event.currentTarget.value;
                      const current = parseRetailerLinks(book.retailerLinks)
                        .map((link) => `${link.label} | ${link.url}`).join('\n');
                      if (value !== current) updateBook(book.$id, 'retailerLinks', value);
                    }}
                  />
                  <small className="form-hint">{messages.retailerOptionsHint}</small>
                </label>
                <div className="admin-gallery-editor">
                  <label className="admin-retailer-editor">
                    <span>{messages.galleryImages}: {book.title}</span>
                    <input
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      multiple
                      disabled={uploadingGalleryBookId === book.$id ||
                        (book.galleryFileIds?.length ?? 0) >= 8}
                      onChange={(event) => {
                        void addGalleryImages(book.$id, event.currentTarget.files, event.currentTarget);
                      }}
                    />
                    <small className="form-hint">
                      {uploadingGalleryBookId === book.$id
                        ? messages.uploadingGallery
                        : messages.galleryImagesHint}
                    </small>
                  </label>
                  {(book.galleryFileIds?.length ?? 0) > 0 && (
                    <div className="admin-gallery-thumbnails">
                      {book.galleryFileIds!.map((fileId, index) => (
                        <Image
                          key={fileId}
                          src={coverImageUrl(
                            fileId,
                            appwrite.endpoint,
                            appwrite.projectId,
                            appwrite.bookCoversBucketId
                          )}
                          alt={`${book.title} ${messages.galleryImages} ${index + 1}`}
                          width={48}
                          height={64}
                          unoptimized
                        />
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="dashboard-section order-section" id="orders">
          <div className="dashboard-section-heading">
            <h2>{messages.orders}</h2>
            <span className="dashboard-count">{orders.length}</span>
          </div>
          {orders.length === 0 && <p className="shelf-message">{messages.noOrders}</p>}
          <div className="dashboard-list order-list">
            {orders.map((order) => (
              <article className="order-row" key={order.$id}>
                <div className="order-summary">
                  <strong>{order.orderNumber}</strong>
                  <span>{order.customerEmail}</span>
                  <span>{new Intl.NumberFormat(undefined, {
                    style: 'currency',
                    currency: order.currency
                  }).format(order.totalMinor / 100)}</span>
                </div>
                <label>
                  <span className="visually-hidden">{messages.status}: {order.orderNumber}</span>
                  <select
                    value={order.status}
                    onChange={(event) => updateOrder(order.$id, event.target.value as OrderStatus)}
                  >
                    {orderStatuses.map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                </label>
              </article>
            ))}
          </div>
        </section>

        <section className="dashboard-section group-section" id="book-groups">
          <div className="dashboard-section-heading">
            <h2>{messages.bookGroups}</h2>
            <span className="dashboard-count">{groups.length}</span>
          </div>
          <form className="book-admin-form" onSubmit={addBookGroup}>
            <h3>{messages.createGroup}</h3>
            <div className="form-grid">
              <label>
                <span>{messages.groupName}</span>
                <input name="name" maxLength={256} required />
              </label>
              <label>
                <span>{messages.groupKind}</span>
                <select name="kind" defaultValue="bundle">
                  <option value="bundle">{messages.bundle}</option>
                  <option value="series">{messages.series}</option>
                </select>
              </label>
              <label className="wide-field">
                <span>{messages.groupDescription}</span>
                <textarea name="description" rows={3} maxLength={2000} required />
              </label>
              <fieldset className="wide-field group-book-options">
                <legend>{messages.groupBooks}</legend>
                {books.map((book) => (
                  <label key={book.$id}>
                    <input type="checkbox" name="bookIds" value={book.$id} />
                    <span>{book.title}</span>
                  </label>
                ))}
              </fieldset>
              <label>
                <span>{messages.publishing}</span>
                <select name="status" defaultValue="draft">
                  <option value="draft">{messages.draft}</option>
                  <option value="published">{messages.published}</option>
                </select>
              </label>
            </div>
            <button className="portal-primary-button form-submit" disabled={isSavingGroup} type="submit">
              {isSavingGroup ? messages.savingGroup : messages.createGroupButton}
            </button>
          </form>
          <div className="dashboard-list">
            {groups.length === 0 && <p className="shelf-message">{messages.noGroups}</p>}
            {groups.map((group) => (
              <article className="admin-group-row" key={group.$id}>
                <strong>{group.name}</strong>
                <span>
                  {group.kind === 'bundle' ? messages.bundle : messages.series} ·{' '}
                  {group.status === 'published' ? messages.published : messages.draft}
                </span>
                <p>{group.description}</p>
                <small>{group.bookIds.map((id) => books.find((book) => book.$id === id)?.title ?? id).join(' · ')}</small>
              </article>
            ))}
          </div>
        </section>

        <section className="dashboard-section review-moderation-section" id="review-moderation">
          <div className="dashboard-section-heading">
            <h2>{messages.reviewModeration}</h2>
            <span className="dashboard-count">
              {reviews.filter((review) => review.status === 'pending').length}
            </span>
          </div>
          {reviews.length === 0 && <p className="shelf-message">{messages.noReviews}</p>}
          <div className="dashboard-list">
            {reviews.map((review) => (
              <article className="admin-review-row" key={review.$id}>
                <strong>{books.find((book) => book.$id === review.bookId)?.title ?? review.bookId}</strong>
                <span>
                  {review.customerName} · {'★'.repeat(review.rating)} ·{' '}
                  {review.status === 'approved'
                    ? messages.reviewApproved
                    : review.status === 'rejected' ? messages.reviewRejected : messages.reviewPending}
                </span>
                {review.title && <h3>{review.title}</h3>}
                <p>{review.body}</p>
                {review.status === 'pending' && (
                  <div className="admin-review-actions">
                    <button
                      className="portal-secondary-button"
                      type="button"
                      onClick={() => moderateReview(review.$id, 'approved')}
                    >
                      {messages.approveReview}
                    </button>
                    <button
                      className="portal-secondary-button"
                      type="button"
                      onClick={() => moderateReview(review.$id, 'rejected')}
                    >
                      {messages.rejectReview}
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
