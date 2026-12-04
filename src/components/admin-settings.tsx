'use client';

import Image from 'next/image';
import Link from 'next/link';
import {FormEvent, useEffect, useState} from 'react';
import {SignOutButton} from '@/components/auth-form';

type AdminSettingsMessages = {
  dashboardNavigation: string;
  dashboard: string;
  mediaLibrary: string;
  settings: string;
  backToStore: string;
  signOut: string;
  settingsTitle: string;
  settingsDescription: string;
  faviconTitle: string;
  faviconHint: string;
  faviconPreview: string;
  faviconUpload: string;
  faviconUploading: string;
  faviconSave: string;
  faviconSaving: string;
  faviconUseDefault: string;
  faviconSaved: string;
  faviconLoading: string;
  faviconError: string;
  fileError: string;
};

export function AdminSettings({
  locale,
  messages
}: {
  locale: string;
  messages: AdminSettingsMessages;
}) {
  const [faviconUrl, setFaviconUrl] = useState('');
  const [settingsState, setSettingsState] = useState<
    'loading' | 'ready' | 'uploading' | 'saving' | 'saved' | 'error'
  >('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/admin/site-settings')
      .then(async (response) => {
        const result = await response.json() as {faviconUrl?: string; error?: string};
        if (!response.ok || typeof result.faviconUrl !== 'string') {
          throw new Error(result.error ?? messages.faviconError);
        }
        return result.faviconUrl;
      })
      .then((url) => {
        if (!active) return;
        setFaviconUrl(url);
        setSettingsState('ready');
      })
      .catch((caught: unknown) => {
        if (!active) return;
        setError(caught instanceof Error ? caught.message : messages.faviconError);
        setSettingsState('error');
      });

    return () => {
      active = false;
    };
  }, [messages.faviconError]);

  async function uploadFavicon(file: File) {
    setError('');
    setSettingsState('uploading');
    try {
      const formData = new FormData();
      formData.set('file', file);
      const response = await fetch('/api/admin/media', {method: 'POST', body: formData});
      const result = await response.json() as {asset?: {url?: string}; error?: string};
      if (!response.ok || !result.asset?.url) {
        throw new Error(result.error ?? messages.fileError);
      }
      setFaviconUrl(result.asset.url);
      setSettingsState('ready');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : messages.fileError);
      setSettingsState('error');
    }
  }

  async function saveFavicon(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSettingsState('saving');
    try {
      const response = await fetch('/api/admin/site-settings', {
        method: 'PATCH',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({faviconUrl})
      });
      const result = await response.json() as {faviconUrl?: string; error?: string};
      if (!response.ok || typeof result.faviconUrl !== 'string') {
        throw new Error(result.error ?? messages.faviconError);
      }
      setFaviconUrl(result.faviconUrl);
      setSettingsState('saved');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : messages.faviconError);
      setSettingsState('error');
    }
  }

  const isBusy = settingsState === 'loading' ||
    settingsState === 'uploading' ||
    settingsState === 'saving';

  return (
    <main className="portal-page dashboard-page admin-dashboard-page admin-settings-page">
      <header className="portal-header admin-topbar">
        <Link className="portal-brand-logo admin-brand-logo" href={`/${locale}`} aria-label="Krabben Books">
          <Image
            src="/krabben-books-horizontal.png"
            alt="Krabben Books"
            width={7880}
            height={1865}
            sizes="(max-width: 760px) 155px, 180px"
          />
        </Link>
        <nav className="admin-topbar-nav" aria-label={messages.dashboardNavigation}>
          <Link href={`/${locale}/admin`}>{messages.dashboard}</Link>
          <Link href={`/${locale}/admin/media`}>{messages.mediaLibrary}</Link>
          <Link aria-current="page" href={`/${locale}/admin/settings`}>{messages.settings}</Link>
        </nav>
        <div className="portal-header-actions">
          <Link className="portal-back-link" href={`/${locale}`}>{messages.backToStore}</Link>
          <SignOutButton label={messages.signOut} />
        </div>
      </header>

      <section className="dashboard-intro">
        <h1>{messages.settingsTitle}</h1>
        <p className="shelf-message">{messages.settingsDescription}</p>
      </section>

      <section className="dashboard-section admin-favicon-settings">
        <h2>{messages.faviconTitle}</h2>
        <p>{messages.faviconHint}</p>

        <div className="admin-favicon-preview-row">
          <Image
            className="admin-favicon-preview"
            src={faviconUrl || '/favicon-default.png'}
            alt={messages.faviconPreview}
            width={64}
            height={64}
            unoptimized
          />
          <span>{messages.faviconPreview}</span>
        </div>

        {settingsState === 'loading' && (
          <p className="shelf-message" role="status">{messages.faviconLoading}</p>
        )}
        {error && <p className="portal-error" role="alert">{error}</p>}
        {settingsState === 'saved' && (
          <p className="dashboard-notice" role="status">{messages.faviconSaved}</p>
        )}

        <form className="admin-favicon-form" onSubmit={saveFavicon}>
          <label className="portal-primary-button media-upload-button admin-favicon-upload">
            {settingsState === 'uploading' ? messages.faviconUploading : messages.faviconUpload}
            <input
              accept="image/png,image/jpeg,image/webp"
              disabled={isBusy}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                if (file) void uploadFavicon(file);
                event.currentTarget.value = '';
              }}
              type="file"
            />
          </label>
          <div className="admin-favicon-actions">
            <button
              className="portal-secondary-button"
              disabled={isBusy || !faviconUrl}
              onClick={() => {
                setError('');
                setFaviconUrl('');
                setSettingsState('ready');
              }}
              type="button"
            >
              {messages.faviconUseDefault}
            </button>
            <button
              className="portal-primary-button"
              disabled={isBusy || settingsState === 'saved'}
              type="submit"
            >
              {settingsState === 'saving' ? messages.faviconSaving : messages.faviconSave}
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
