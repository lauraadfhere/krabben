'use client';

import Image from 'next/image';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {FormEvent, useRef, useState, type RefObject} from 'react';
import {
  coverImageUrl,
  parseRetailerLinks,
  parseRetailerLinkLines,
  type BookDocument
} from '@/lib/store/types';

const bookTypes = ['books', 'notebook', 'coloring-books', 'practical-books', 'activity-books', 'other'] as const;
type BookType = typeof bookTypes[number];

type Labels = {
  addBook: string;
  editBook: string;
  backToInventory: string;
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
  descriptionRequired: string;
  richDescription: string;
  richDescriptionHint: string;
  aPlusContent: string;
  aPlusContentHint: string;
  insertImage: string;
  uploadingImage: string;
  editorBold: string;
  editorItalic: string;
  editorHeading: string;
  editorSubheading: string;
  editorBulletList: string;
  editorNumberedList: string;
  editorQuote: string;
  editorLinkUrl: string;
  editorInsertLink: string;
  price: string;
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
  retailerOptions: string;
  retailerOptionsHint: string;
  galleryImages: string;
  galleryImagesHint: string;
  galleryLimit: string;
  ebookFile: string;
  ebookFileAttached: string;
  publishing: string;
  draft: string;
  published: string;
  featured: string;
  saveBook: string;
  savingBook: string;
  bookAdded: string;
  bookUpdated: string;
  tryAgain: string;
  fileError: string;
  ebookRequired: string;
  removeImage: string;
};

type Props = {
  locale: string;
  book?: BookDocument;
  appwrite: {
    endpoint: string;
    projectId: string;
    bookCoversBucketId: string;
  };
  labels: Labels;
};

function categoriesForType(type: string, value: string) {
  const categories = value.split(',').map((category) => category.trim()).filter(Boolean);
  const selectedType = bookTypes.includes(type as BookType) && type !== 'other' ? type : '';
  return [...new Set([selectedType, ...categories].filter(Boolean))];
}

function extraCategories(categories: string[] = []) {
  return categories.filter((category) => !bookTypes.includes(category as BookType)).join(', ');
}

async function uploadFile(file: File, kind: 'cover' | 'ebook', fallback: string): Promise<string> {
  const formData = new FormData();
  formData.set('file', file);
  formData.set('kind', kind);
  const response = await fetch('/api/admin/files', {method: 'POST', body: formData});
  const result = await response.json() as {fileId?: string; error?: string};
  if (!response.ok || !result.fileId) throw new Error(result.error ?? fallback);
  return result.fileId;
}

async function uploadCover(file: File, fallback: string): Promise<string> {
  const formData = new FormData();
  formData.set('file', file);
  const response = await fetch('/api/admin/media', {method: 'POST', body: formData});
  const result = await response.json() as {asset?: {url?: string}; error?: string};
  if (!response.ok || !result.asset?.url) throw new Error(result.error ?? fallback);
  return result.asset.url;
}

type EditorIconName = 'bold' | 'italic' | 'heading2' | 'heading3' | 'bulletList' | 'numberedList' | 'quote' | 'link' | 'image';

function EditorIcon({name}: {name: EditorIconName}) {
  const icon = {
    bold: <path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zm0 7h7a3.5 3.5 0 0 1 0 7H7z" />,
    italic: <><path d="M10 5h8M6 19h8M15 5 9 19" /></>,
    heading2: <><path d="M4 5v14M12 5v14M4 12h8" /><text x="15" y="18" stroke="none" fill="currentColor" fontSize="11" fontWeight="700">2</text></>,
    heading3: <><path d="M4 5v14M12 5v14M4 12h8" /><text x="15" y="18" stroke="none" fill="currentColor" fontSize="11" fontWeight="700">3</text></>,
    bulletList: <><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4" cy="6" r="1" /><circle cx="4" cy="12" r="1" /><circle cx="4" cy="18" r="1" /></>,
    numberedList: <><path d="M9 6h11M9 12h11M9 18h11" /><path d="M3 5h2v3M3 11h2l-2 2h2M3 17h2v2H3" /></>,
    quote: <path d="M10 11H5V6h6v6l-4 6m12-7h-5V6h6v6l-4 6" />,
    link: <><path d="M10 13.5a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.7 1.7" /><path d="M14 10.5a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 19.2l1.7-1.7" /></>,
    image: <><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="9" r="1.5" /><path d="m21 15-5-5L5 20" /></>
  }[name];

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {icon}
    </svg>
  );
}

type RichToolLabels = Pick<Labels,
  'editorBold' | 'editorItalic' | 'editorHeading' | 'editorSubheading' |
  'editorBulletList' | 'editorNumberedList' | 'editorQuote' | 'editorLinkUrl' |
  'editorInsertLink' | 'insertImage' | 'uploadingImage' | 'fileError'>;

function RichTextEditor({
  id,
  label,
  hint,
  dir,
  initialHtml,
  labels,
  editorRef,
  onError
}: {
  id: string;
  label: string;
  hint: string;
  dir: 'ltr' | 'rtl';
  initialHtml: string;
  labels: RichToolLabels;
  editorRef: RefObject<HTMLDivElement | null>;
  onError: (message: string) => void;
}) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');

  function rememberSelection() {
    const selection = window.getSelection();
    if (selection?.rangeCount && editorRef.current?.contains(selection.anchorNode)) {
      savedRangeRef.current = selection.getRangeAt(0).cloneRange();
    }
  }

  function runCommand(command: string, value?: string) {
    editorRef.current?.focus();
    const selection = window.getSelection();
    if (savedRangeRef.current && selection) {
      selection.removeAllRanges();
      selection.addRange(savedRangeRef.current);
    }
    document.execCommand(command, false, value);
    rememberSelection();
  }

  async function insertImage(file: File) {
    onError('');
    setUploadingImage(true);
    try {
      const url = await uploadCover(file, labels.fileError);
      const editor = editorRef.current;
      if (!editor) return;
      editor.focus();
      const selection = window.getSelection();
      if (savedRangeRef.current && selection) {
        selection.removeAllRanges();
        selection.addRange(savedRangeRef.current);
      }
      const image = document.createElement('img');
      image.src = url;
      image.alt = '';
      const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
      if (range && editor.contains(range.commonAncestorContainer)) {
        range.deleteContents();
        range.insertNode(image);
        range.setStartAfter(image);
        range.collapse(true);
        selection?.removeAllRanges();
        selection?.addRange(range);
      } else {
        editor.append(image);
      }
      rememberSelection();
    } catch (caught) {
      onError(caught instanceof Error ? caught.message : labels.fileError);
    } finally {
      setUploadingImage(false);
    }
  }

  return (
    <>
      <label className="admin-rich-editor-label" htmlFor={id}>{label}</label>
      <small className="form-hint">{hint}</small>
      <div className="admin-rich-editor-toolbar" role="group" aria-label={label}>
        <button className="admin-rich-editor-tool" type="button" aria-label={labels.editorBold} title={labels.editorBold} onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('bold')}>
          <EditorIcon name="bold" />
        </button>
        <button className="admin-rich-editor-tool" type="button" aria-label={labels.editorItalic} title={labels.editorItalic} onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('italic')}>
          <EditorIcon name="italic" />
        </button>
        <button className="admin-rich-editor-tool" type="button" aria-label={labels.editorHeading} title={labels.editorHeading} onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('formatBlock', '<h2>')}>
          <EditorIcon name="heading2" />
        </button>
        <button className="admin-rich-editor-tool" type="button" aria-label={labels.editorSubheading} title={labels.editorSubheading} onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('formatBlock', '<h3>')}>
          <EditorIcon name="heading3" />
        </button>
        <button className="admin-rich-editor-tool" type="button" aria-label={labels.editorBulletList} title={labels.editorBulletList} onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('insertUnorderedList')}>
          <EditorIcon name="bulletList" />
        </button>
        <button className="admin-rich-editor-tool" type="button" aria-label={labels.editorNumberedList} title={labels.editorNumberedList} onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('insertOrderedList')}>
          <EditorIcon name="numberedList" />
        </button>
        <button className="admin-rich-editor-tool" type="button" aria-label={labels.editorQuote} title={labels.editorQuote} onMouseDown={(event) => event.preventDefault()} onClick={() => runCommand('formatBlock', '<blockquote>')}>
          <EditorIcon name="quote" />
        </button>
        <label className="admin-rich-editor-link">
          <span className="visually-hidden">{labels.editorLinkUrl}</span>
          <input
            type="url"
            value={linkUrl}
            onChange={(event) => setLinkUrl(event.target.value)}
            placeholder={labels.editorLinkUrl}
          />
        </label>
        <button
          className="admin-rich-editor-tool"
          type="button"
          aria-label={labels.editorInsertLink}
          title={labels.editorInsertLink}
          disabled={!linkUrl.trim()}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => {
            if (!linkUrl.trim()) return;
            runCommand('createLink', linkUrl);
            setLinkUrl('');
          }}
        >
          <EditorIcon name="link" />
        </button>
        <button
          className="admin-rich-editor-tool"
          type="button"
          disabled={uploadingImage}
          aria-label={uploadingImage ? labels.uploadingImage : labels.insertImage}
          title={uploadingImage ? labels.uploadingImage : labels.insertImage}
          onMouseDown={(event) => {
            rememberSelection();
            event.preventDefault();
          }}
          onClick={() => imageInputRef.current?.click()}
        >
          <EditorIcon name="image" />
        </button>
        <input
          ref={imageInputRef}
          className="visually-hidden"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];
            if (file) void insertImage(file);
            event.currentTarget.value = '';
          }}
        />
      </div>
      <div
        id={id}
        ref={editorRef}
        className="admin-rich-editor-canvas"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-placeholder={hint}
        dir={dir}
        dangerouslySetInnerHTML={{__html: initialHtml}}
        onInput={rememberSelection}
        onKeyUp={rememberSelection}
        onMouseUp={rememberSelection}
      />
    </>
  );
}

export function AdminBookEditor({locale, book, appwrite, labels}: Props) {
  const router = useRouter();
  const contentEditorRef = useRef<HTMLDivElement>(null);
  const aPlusEditorRef = useRef<HTMLDivElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [galleryFileIds, setGalleryFileIds] = useState(book?.galleryFileIds ?? []);
  const isEditing = Boolean(book);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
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
      if (galleryFiles.length + galleryFileIds.length > 8) throw new Error(labels.galleryLimit);
      const coverUrl = cover instanceof File && cover.size > 0
        ? await uploadCover(cover, labels.fileError)
        : undefined;
      const ebookFileId = ebookFile instanceof File && ebookFile.size > 0
        ? await uploadFile(ebookFile, 'ebook', labels.fileError)
        : undefined;
      if (
        data.get('format') === 'ebook' &&
        data.get('status') === 'published' &&
        !ebookFileId &&
        !book?.ebookFileId
      ) {
        throw new Error(labels.ebookRequired);
      }
      const uploadedGalleryIds: string[] = [];
      for (const file of galleryFiles) uploadedGalleryIds.push(await uploadFile(file, 'cover', labels.fileError));
      const retailerLinks = parseRetailerLinkLines(String(data.get('retailerLinks') ?? ''));
      const richDescriptionHtml = contentEditorRef.current?.innerHTML ?? '';
      const aPlusHtml = aPlusEditorRef.current?.innerHTML ?? '';
      const description = String(data.get('description') ?? '').trim() ||
        (contentEditorRef.current?.innerText ?? '').replace(/\s+/g, ' ').trim();
      if (!description || description.length > 4000) {
        throw new Error(labels.descriptionRequired);
      }
      const payload = {
        title: data.get('title'),
        author: data.get('author'),
        format: data.get('format'),
        description,
        richDescriptionHtml,
        aPlusHtml,
        price: data.get('price'),
        priceMinor: Math.round(Number(data.get('price') || 0) * 100),
        isbn: data.get('isbn'),
        pageCount: data.get('pageCount'),
        videoUrl: data.get('videoUrl'),
        language: data.get('language'),
        categories: categoriesForType(
          String(data.get('bookType') ?? 'books'),
          String(data.get('categories') ?? '')
        ).join(','),
        stockQuantity: data.get('stockQuantity'),
        retailerLinks,
        galleryFileIds: [...galleryFileIds, ...uploadedGalleryIds],
        ...(coverUrl ? {coverUrl} : {}),
        ...(ebookFileId ? {ebookFileId} : {}),
        status: data.get('status'),
        featured: data.get('featured') === 'on'
      };
      const response = await fetch(
        isEditing ? `/api/admin/books/${encodeURIComponent(book!.$id)}` : '/api/admin/books',
        {
          method: isEditing ? 'PATCH' : 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(payload)
        }
      );
      const result = await response.json() as {book?: BookDocument; error?: string};
      if (!response.ok || !result.book) throw new Error(result.error ?? labels.tryAgain);
      if (isEditing) {
        setNotice(labels.bookUpdated);
        setGalleryFileIds(result.book.galleryFileIds ?? []);
        form.querySelectorAll<HTMLInputElement>('input[type="file"]').forEach((input) => {
          input.value = '';
        });
      } else {
        router.push(`/${locale}/admin/books/${encodeURIComponent(result.book.$id)}`);
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : labels.tryAgain);
    } finally {
      setIsSaving(false);
    }
  }

  function removeGalleryImage(fileId: string) {
    setGalleryFileIds((current) => current.filter((item) => item !== fileId));
  }

  return (
    <section className="admin-book-editor-page" aria-labelledby="admin-book-editor-title">
      <div className="admin-book-editor-heading">
        <div>
          <h1 id="admin-book-editor-title">{isEditing ? labels.editBook : labels.addBook}</h1>
          {book && <p>{book.title}</p>}
        </div>
        <Link className="portal-secondary-button" href={`/${locale}/admin/books`}>{labels.backToInventory}</Link>
      </div>
      {error && <p className="portal-error" role="alert">{error}</p>}
      {notice && <p className="dashboard-notice" role="status">{notice}</p>}
      <form className="book-admin-form" onSubmit={submit}>
        <div className="form-grid">
          <label>
            <span>{labels.bookTitle}</span>
            <input name="title" maxLength={256} defaultValue={book?.title ?? ''} required />
          </label>
          <label>
            <span>{labels.author}</span>
            <input name="author" maxLength={160} defaultValue={book?.author ?? ''} required />
          </label>
          <label>
            <span>{labels.format}</span>
            <select name="format" defaultValue={book?.format ?? 'ebook'}>
              <option value="ebook">{labels.ebook}</option>
              <option value="paperback">{labels.paperback}</option>
            </select>
          </label>
          <label>
            <span>{labels.bookType}</span>
            <select
              name="bookType"
              defaultValue={book ? bookTypes.find((type) => book.categories.includes(type)) ?? 'other' : 'books'}
            >
              <option value="books">{labels.book}</option>
              <option value="notebook">{labels.notebook}</option>
              <option value="coloring-books">{labels.coloringBook}</option>
              <option value="practical-books">{labels.practicalBook}</option>
              <option value="activity-books">{labels.activityBook}</option>
              <option value="other">{labels.other}</option>
            </select>
          </label>
          <label>
            <span>{labels.price}</span>
            <input
              name="price"
              type="number"
              min="0"
              step="0.01"
              defaultValue={book ? (book.priceMinor / 100).toFixed(2) : ''}
            />
            <small className="form-hint">{labels.retailerPriceHint}</small>
          </label>
          <label>
            <span>{labels.language}</span>
            <input name="language" maxLength={16} defaultValue={book?.language ?? 'en'} required />
          </label>
          <label>
            <span>{labels.stock}</span>
            <input name="stockQuantity" type="number" min="0" step="1" defaultValue={book?.stockQuantity ?? 0} required />
          </label>
          <label>
            <span>{labels.isbn}</span>
            <input name="isbn" maxLength={20} defaultValue={book?.isbn ?? ''} />
          </label>
          <label>
            <span>{labels.pageCount}</span>
            <input name="pageCount" type="number" min="1" max="1000000" step="1" defaultValue={book?.pageCount ?? ''} />
          </label>
          <label>
            <span>{labels.categories}</span>
            <input name="categories" maxLength={960} defaultValue={extraCategories(book?.categories)} />
          </label>
          <label className="wide-field">
            <span>{labels.videoUrl}</span>
            <input name="videoUrl" type="url" maxLength={2048} defaultValue={book?.videoUrl ?? ''} />
            <small className="form-hint">{labels.videoUrlHint}</small>
          </label>
          <label className="wide-field">
            <span>{labels.description}</span>
            <textarea name="description" rows={5} maxLength={4000} defaultValue={book?.description ?? ''} />
          </label>
          <div className="wide-field admin-rich-editor admin-book-rich-editor">
            <RichTextEditor
              id="book-rich-content"
              label={labels.richDescription}
              hint={labels.richDescriptionHint}
              dir={locale === 'ar' ? 'rtl' : 'ltr'}
              initialHtml={book?.richDescriptionHtml ?? ''}
              labels={labels}
              editorRef={contentEditorRef}
              onError={setError}
            />
          </div>
          <div className="wide-field admin-rich-editor admin-book-rich-editor">
            <RichTextEditor
              id="book-aplus-content"
              label={labels.aPlusContent}
              hint={labels.aPlusContentHint}
              dir={locale === 'ar' ? 'rtl' : 'ltr'}
              initialHtml={book?.aPlusHtml ?? ''}
              labels={labels}
              editorRef={aPlusEditorRef}
              onError={setError}
            />
          </div>
          <label className="wide-field">
            <span>{labels.retailerOptions}</span>
            <textarea
              name="retailerLinks"
              rows={3}
              maxLength={16384}
              defaultValue={parseRetailerLinks(book?.retailerLinks).map((link) => `${link.label} | ${link.url}`).join('\n')}
              placeholder="Retailer name | https://…"
            />
            <small className="form-hint">{labels.retailerOptionsHint}</small>
          </label>
          <label>
            <span>{labels.cover}</span>
            <input name="cover" type="file" accept=".jpg,.jpeg,.png,.webp" />
            <small className="form-hint">{labels.collectionCoverHint}</small>
          </label>
          <label>
            <span>{labels.ebookFile}</span>
            <input name="ebookFile" type="file" accept=".pdf,.epub" />
            {book?.ebookFileId && <small className="form-hint">{labels.ebookFileAttached}</small>}
          </label>
          <label className="wide-field">
            <span>{labels.galleryImages}</span>
            <input
              name="galleryImages"
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              multiple
              disabled={galleryFileIds.length >= 8}
            />
            <small className="form-hint">{labels.galleryImagesHint}</small>
          </label>
          <label>
            <span>{labels.publishing}</span>
            <select name="status" defaultValue={book?.status ?? 'draft'}>
              <option value="draft">{labels.draft}</option>
              <option value="published">{labels.published}</option>
            </select>
          </label>
          <label className="checkbox-field">
            <input name="featured" type="checkbox" defaultChecked={book?.featured ?? false} />
            <span>{labels.featured}</span>
          </label>
        </div>
        {galleryFileIds.length > 0 && (
          <div className="admin-book-editor-gallery" aria-label={labels.galleryImages}>
            {galleryFileIds.map((fileId, index) => (
              <div className="admin-book-editor-gallery-item" key={fileId}>
                <Image
                  src={coverImageUrl(fileId, appwrite.endpoint, appwrite.projectId, appwrite.bookCoversBucketId)}
                  alt={`${book?.title} ${labels.galleryImages} ${index + 1}`}
                  width={72}
                  height={96}
                  unoptimized
                />
                <button type="button" onClick={() => removeGalleryImage(fileId)}>
                  {labels.removeImage}
                </button>
              </div>
            ))}
          </div>
        )}
        <button className="portal-primary-button form-submit" disabled={isSaving} type="submit">
          {isSaving ? labels.savingBook : labels.saveBook}
        </button>
      </form>
    </section>
  );
}
