'use client';

import Image from 'next/image';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {FormEvent, useRef, useState} from 'react';
import type {BookDocument, BookGroupDocument} from '@/lib/store/types';

type Props = {
  locale: string;
  group?: BookGroupDocument;
  books: BookDocument[];
  labels: {
    newBundle: string;
    editBundle: string;
    backToBundles: string;
    name: string;
    summary: string;
    cover: string;
    coverHint: string;
    video: string;
    videoHint: string;
    uploadImage: string;
    uploadingImage: string;
    uploadVideo: string;
    uploadingVideo: string;
    content: string;
    contentHint: string;
    groupBooks: string;
    status: string;
    draft: string;
    published: string;
    save: string;
    saving: string;
    saved: string;
    error: string;
    selectBooks: string;
    imageError: string;
    videoError: string;
    fileError: string;
    bold: string;
    italic: string;
    heading: string;
    subheading: string;
    bulletList: string;
    numberedList: string;
    quote: string;
    link: string;
    linkUrl: string;
    insertLink: string;
    removeImage: string;
  };
};

async function uploadImage(file: File, fallback: string) {
  const formData = new FormData();
  formData.set('file', file);
  const response = await fetch('/api/admin/media', {method: 'POST', body: formData});
  const result = await response.json() as {asset?: {url?: string}; error?: string};
  if (!response.ok || !result.asset?.url) throw new Error(result.error ?? fallback);
  return result.asset.url;
}

export function AdminBundleEditor({locale, group, books, labels}: Props) {
  const router = useRouter();
  const editorRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const [coverUrl, setCoverUrl] = useState(group?.coverUrl ?? '');
  const [videoUrl, setVideoUrl] = useState(group?.videoUrl ?? '');
  const [linkUrl, setLinkUrl] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const isEditing = Boolean(group);

  function rememberSelection() {
    const selection = window.getSelection();
    if (selection?.rangeCount && editorRef.current?.contains(selection.anchorNode)) {
      savedRangeRef.current = selection.getRangeAt(0).cloneRange();
    }
  }

  function runEditorCommand(command: string, value?: string) {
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
    setError('');
    setUploadingImage(true);
    try {
      const url = await uploadImage(file, labels.imageError);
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
      setError(caught instanceof Error ? caught.message : labels.imageError);
    } finally {
      setUploadingImage(false);
    }
  }

  async function uploadVideo(file: File) {
    setError('');
    setUploadingVideo(true);
    try {
      const formData = new FormData();
      formData.set('file', file);
      const response = await fetch('/api/admin/bundle-media', {method: 'POST', body: formData});
      const result = await response.json() as {asset?: {url?: string}; error?: string};
      if (!response.ok || !result.asset?.url) {
        throw new Error(result.error ?? labels.videoError);
      }
      setVideoUrl(result.asset.url);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : labels.videoError);
    } finally {
      setUploadingVideo(false);
    }
  }

  async function saveBundle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setNotice('');
    const form = event.currentTarget;
    const data = new FormData(form);
    const bookIds = data.getAll('bookIds').map(String);
    if (bookIds.length < 2 || bookIds.length > 30) {
      setError(labels.selectBooks);
      return;
    }
    const contentHtml = editorRef.current?.innerHTML ?? '';

    setIsSaving(true);
    try {
      const payload = {
        name: data.get('name'),
        description: data.get('description'),
        contentHtml,
        coverUrl,
        videoUrl,
        bookIds,
        status: data.get('status')
      };
      const response = await fetch(
        isEditing ? `/api/admin/book-groups/${encodeURIComponent(group!.$id)}` : '/api/admin/book-groups',
        {
          method: isEditing ? 'PATCH' : 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({...payload, kind: 'bundle'})
        }
      );
      const result = await response.json() as {group?: BookGroupDocument; error?: string};
      if (!response.ok || !result.group) throw new Error(result.error ?? labels.error);
      if (isEditing) {
        setNotice(labels.saved);
        router.refresh();
      } else {
        router.push(`/${locale}/admin/bundles/${encodeURIComponent(result.group.$id)}`);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : labels.error);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="admin-bundle-editor-page" aria-labelledby="admin-bundle-editor-title">
      <div className="admin-bundle-editor-heading">
        <div>
          <h1 id="admin-bundle-editor-title">{isEditing ? labels.editBundle : labels.newBundle}</h1>
          {group && <p>{group.name}</p>}
        </div>
        <Link className="portal-secondary-button" href={`/${locale}/admin/bundles`}>{labels.backToBundles}</Link>
      </div>
      {error && <p className="portal-error" role="alert">{error}</p>}
      {notice && <p className="dashboard-notice" role="status">{notice}</p>}

      <form className="book-admin-form" onSubmit={(event) => void saveBundle(event)}>
        <div className="form-grid">
          <label>
            <span>{labels.name}</span>
            <input name="name" maxLength={256} defaultValue={group?.name ?? ''} required />
          </label>
          <label>
            <span>{labels.status}</span>
            <select name="status" defaultValue={group?.status ?? 'draft'}>
              <option value="draft">{labels.draft}</option>
              <option value="published">{labels.published}</option>
            </select>
          </label>
          <label className="wide-field">
            <span>{labels.summary}</span>
            <textarea name="description" rows={3} maxLength={2000} defaultValue={group?.description ?? ''} required />
          </label>
          <label>
            <span>{labels.cover}</span>
            <input
              accept="image/png,image/jpeg,image/webp,image/gif"
              disabled={uploadingCover}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                if (file) {
                  setError('');
                  setUploadingCover(true);
                  void uploadImage(file, labels.imageError)
                    .then(setCoverUrl)
                    .catch((caught: unknown) => {
                      setError(caught instanceof Error ? caught.message : labels.imageError);
                    })
                    .finally(() => setUploadingCover(false));
                }
                event.currentTarget.value = '';
              }}
              type="file"
            />
            <small className="form-hint">{labels.coverHint}</small>
          </label>
          <label>
            <span>{labels.video}</span>
            <input
              type="url"
              maxLength={2048}
              value={videoUrl}
              onChange={(event) => setVideoUrl(event.target.value)}
              placeholder="YouTube, Vimeo, or Cloudinary URL"
            />
            <small className="form-hint">{labels.videoHint}</small>
          </label>
          {coverUrl && (
            <div className="admin-bundle-cover-preview">
              <Image src={coverUrl} alt={labels.cover} width={176} height={118} unoptimized />
              <button type="button" className="portal-text-button" onClick={() => setCoverUrl('')}>
                {labels.removeImage}
              </button>
            </div>
          )}
          <div className="wide-field admin-bundle-video-upload">
            <label>
              <span>{labels.video}</span>
              <input
                accept="video/mp4,video/webm,video/quicktime,video/ogg"
                disabled={uploadingVideo}
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  if (file) void uploadVideo(file);
                  event.currentTarget.value = '';
                }}
                type="file"
              />
            </label>
            <small className="form-hint">
              {uploadingVideo ? labels.uploadingVideo : labels.videoHint}
            </small>
          </div>
          <fieldset className="wide-field group-book-options admin-bundle-book-options">
            <legend>{labels.groupBooks}</legend>
            {books.map((bookItem) => (
              <label key={bookItem.$id}>
                <input
                  type="checkbox"
                  name="bookIds"
                  value={bookItem.$id}
                  defaultChecked={group?.bookIds.includes(bookItem.$id) ?? false}
                />
                <span>{bookItem.title} · {bookItem.author}</span>
              </label>
            ))}
          </fieldset>
          <div className="wide-field admin-rich-editor">
            <label className="admin-rich-editor-label" htmlFor="bundle-rich-content">{labels.content}</label>
            <small className="form-hint">{labels.contentHint}</small>
            <div className="admin-rich-editor-toolbar" role="group" aria-label={labels.content}>
              <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => runEditorCommand('bold')}><strong>{labels.bold}</strong></button>
              <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => runEditorCommand('italic')}><em>{labels.italic}</em></button>
              <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => runEditorCommand('formatBlock', '<h2>')}>{labels.heading}</button>
              <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => runEditorCommand('formatBlock', '<h3>')}>{labels.subheading}</button>
              <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => runEditorCommand('insertUnorderedList')}>{labels.bulletList}</button>
              <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => runEditorCommand('insertOrderedList')}>{labels.numberedList}</button>
              <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => runEditorCommand('formatBlock', '<blockquote>')}>{labels.quote}</button>
              <label className="admin-rich-editor-link">
                <span className="visually-hidden">{labels.linkUrl}</span>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(event) => setLinkUrl(event.target.value)}
                  placeholder={labels.linkUrl}
                />
              </label>
              <button
                type="button"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  if (!linkUrl.trim()) return;
                  runEditorCommand('createLink', linkUrl);
                  setLinkUrl('');
                }}
              >
                {labels.insertLink}
              </button>
              <button
                type="button"
                disabled={uploadingImage}
                onMouseDown={(event) => {
                  rememberSelection();
                  event.preventDefault();
                }}
                onClick={() => imageInputRef.current?.click()}
              >
                {uploadingImage ? labels.uploadingImage : labels.uploadImage}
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
              id="bundle-rich-content"
              ref={editorRef}
              className="admin-rich-editor-canvas"
              contentEditable
              suppressContentEditableWarning
              role="textbox"
              aria-multiline="true"
              aria-placeholder={labels.contentHint}
              dir={locale === 'ar' ? 'rtl' : 'ltr'}
              dangerouslySetInnerHTML={{__html: group?.contentHtml ?? ''}}
              onInput={rememberSelection}
              onKeyUp={rememberSelection}
              onMouseUp={rememberSelection}
            />
          </div>
        </div>
        <button className="portal-primary-button form-submit" type="submit" disabled={isSaving || uploadingImage || uploadingCover || uploadingVideo}>
          {isSaving ? labels.saving : labels.save}
        </button>
      </form>
    </section>
  );
}
