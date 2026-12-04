'use client';

import Image from 'next/image';
import {useEffect, useRef, useState} from 'react';

type CookieConsentLabels = {
  continueWithout: string;
  title: string;
  description: string;
  privacyPolicy: string;
  terms: string;
  shippingReturns: string;
  policyLinks: string;
  customize: string;
  acceptAll: string;
  preferencesTitle: string;
  preferencesDescription: string;
  essential: string;
  alwaysOn: string;
  analytics: string;
  personalization: string;
  marketing: string;
  rejectOptional: string;
  saveChoices: string;
  back: string;
  storageError: string;
};

type Preferences = {
  analytics: boolean;
  personalization: boolean;
  marketing: boolean;
};

type DialogView = 'notice' | 'preferences' | null;

const storageKey = 'krabben-cookie-preferences-v1';
const openPreferencesEvent = 'krabben:open-cookie-preferences';
const defaultPreferences: Preferences = {
  analytics: false,
  personalization: false,
  marketing: false
};

function readPreferences(): Preferences {
  const stored = localStorage.getItem(storageKey);
  if (!stored) return defaultPreferences;

  const value: unknown = JSON.parse(stored);
  if (!value || typeof value !== 'object') return defaultPreferences;
  const candidate = value as Partial<Preferences>;
  return {
    analytics: candidate.analytics === true,
    personalization: candidate.personalization === true,
    marketing: candidate.marketing === true
  };
}

function hasSavedPreferences(stored: string | null): boolean {
  if (!stored) return false;
  const value: unknown = JSON.parse(stored);
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return ['analytics', 'personalization', 'marketing'].every(
    (category) => typeof candidate[category] === 'boolean'
  );
}

export function CookieConsent({
  labels,
  privacyHref,
  termsHref,
  shippingReturnsHref
}: {
  labels: CookieConsentLabels;
  privacyHref: string;
  termsHref: string;
  shippingReturnsHref: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState<DialogView>(null);
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    let frame = 0;
    try {
      if (!hasSavedPreferences(localStorage.getItem(storageKey))) {
        frame = window.requestAnimationFrame(() => setView('notice'));
      }
    } catch (error) {
      console.error('Unable to read cookie preferences from this browser.', error);
      frame = window.requestAnimationFrame(() => {
        setStorageError(true);
        setView('notice');
      });
    }

    function openPreferences() {
      try {
        setPreferences(readPreferences());
      } catch (error) {
        console.error('Unable to read cookie preferences from this browser.', error);
        setPreferences(defaultPreferences);
      }
      setStorageError(false);
      setView('preferences');
    }

    window.addEventListener(openPreferencesEvent, openPreferences);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener(openPreferencesEvent, openPreferences);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || view === null) return;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [view]);

  function savePreferences(nextPreferences: Preferences) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(nextPreferences));
      setPreferences(nextPreferences);
      setStorageError(false);
      setView(null);
    } catch (error) {
      console.error('Unable to save cookie preferences in this browser.', error);
      setStorageError(true);
    }
  }

  function rejectOptional() {
    savePreferences(defaultPreferences);
  }

  function acceptAll() {
    savePreferences({analytics: true, personalization: true, marketing: true});
  }

  function openSettings() {
    try {
      setPreferences(readPreferences());
    } catch (error) {
      console.error('Unable to read cookie preferences from this browser.', error);
      setPreferences(defaultPreferences);
    }
    setStorageError(false);
    setView('preferences');
  }

  return (
    <>
      {view !== null && (
        <dialog
          ref={dialogRef}
          className="cookie-consent-dialog"
          aria-labelledby="cookie-consent-title"
          aria-describedby="cookie-consent-description"
          onCancel={(event) => event.preventDefault()}
        >
          {view === 'notice' ? (
            <section className="cookie-consent-panel">
              <h2 id="cookie-consent-title">{labels.title}</h2>
              <p id="cookie-consent-description" className="cookie-consent-copy">
                {labels.description}
              </p>
              {storageError && <p className="cookie-consent-error" role="alert">{labels.storageError}</p>}
              <div className="cookie-consent-actions">
                <button className="cookie-consent-primary" type="button" onClick={acceptAll}>
                  {labels.acceptAll}
                </button>
                <button className="cookie-consent-secondary" type="button" onClick={rejectOptional}>
                  {labels.continueWithout}
                </button>
              </div>
              <nav className="cookie-consent-links" aria-label={labels.policyLinks}>
                <button className="cookie-consent-customize" type="button" onClick={openSettings}>
                  {labels.customize}
                </button>
                <a href={privacyHref}>{labels.privacyPolicy}</a>
                <a href={termsHref}>{labels.terms}</a>
                <a href={shippingReturnsHref}>{labels.shippingReturns}</a>
              </nav>
            </section>
          ) : (
            <section className="cookie-consent-panel cookie-preferences-panel">
              <Image
                className="cookie-consent-logo"
                src="/krabben-books-horizontal.png"
                alt="Krabben Books"
                width={7880}
                height={1865}
                unoptimized
              />
              <h2 id="cookie-consent-title">{labels.preferencesTitle}</h2>
              <p id="cookie-consent-description" className="cookie-consent-copy">
                {labels.preferencesDescription}
              </p>
              <ul className="cookie-preference-list">
                <li>
                  <span>
                    <strong>{labels.essential}</strong>
                    <small>{labels.alwaysOn}</small>
                  </span>
                  <input type="checkbox" checked disabled aria-label={labels.essential} />
                </li>
                {(['analytics', 'personalization', 'marketing'] as const).map((category) => (
                  <li key={category}>
                    <label htmlFor={`cookie-${category}`}>
                      <strong>{labels[category]}</strong>
                    </label>
                    <input
                      id={`cookie-${category}`}
                      type="checkbox"
                      checked={preferences[category]}
                      onChange={(event) => setPreferences((current) => ({
                        ...current,
                        [category]: event.target.checked
                      }))}
                    />
                  </li>
                ))}
              </ul>
              {storageError && <p className="cookie-consent-error" role="alert">{labels.storageError}</p>}
              <div className="cookie-consent-actions">
                <button className="cookie-consent-secondary" type="button" onClick={rejectOptional}>
                  {labels.rejectOptional}
                </button>
                <button className="cookie-consent-primary" type="button" onClick={() => savePreferences(preferences)}>
                  {labels.saveChoices}
                </button>
              </div>
              <button className="cookie-preferences-back" type="button" onClick={() => setView('notice')}>
                {labels.back}
              </button>
            </section>
          )}
        </dialog>
      )}
    </>
  );
}

export function openCookiePreferences() {
  window.dispatchEvent(new Event(openPreferencesEvent));
}

export function CookiePreferencesButton({label}: {label: string}) {
  return (
    <button
      className="cookie-preferences-trigger"
      type="button"
      onClick={openCookiePreferences}
    >
      {label}
    </button>
  );
}
