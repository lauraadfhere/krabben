'use client';

import {useTranslations} from 'next-intl';
import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {sendCatalogEvent} from '@/components/catalog-events';

type Sample = {title: string; author: string; language: string; html: string};
type Heading = {id: string; text: string; level: number};
type Theme = 'light' | 'sepia' | 'dark';

const prefsKey = 'krabben-reader-preferences-v1';
const fontSizes = [15, 17, 19, 22, 25];
const gap = 64;

function readPrefs(): {fontIndex: number; theme: Theme} {
  try {
    const value = JSON.parse(localStorage.getItem(prefsKey) ?? '{}') as {fontIndex?: number; theme?: Theme};
    return {
      fontIndex: typeof value.fontIndex === 'number' && fontSizes[value.fontIndex] ? value.fontIndex : 1,
      theme: value.theme === 'sepia' || value.theme === 'dark' ? value.theme : 'light'
    };
  } catch {
    return {fontIndex: 1, theme: 'light'};
  }
}

/** Opens the rights-cleared sample of a product in a paginated, Kindle-style reader. */
export function ReadSampleButton({bookId, title}: {bookId: string; title: string}) {
  const t = useTranslations('Reader');
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="read-sample-button" type="button" onClick={() => setOpen(true)}>
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V19c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z" /><path d="M12 6v13.5" /></svg>
        {t('readSample')}
      </button>
      {open && <SampleReader bookId={bookId} title={title} onClose={() => setOpen(false)} />}
    </>
  );
}

function SampleReader({bookId, title, onClose}: {bookId: string; title: string; onClose: () => void}) {
  const t = useTranslations('Reader');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [sample, setSample] = useState<Sample | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [page, setPage] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  // The reader only mounts after a click, so browser storage is available here.
  const [fontIndex, setFontIndex] = useState(() => readPrefs().fontIndex);
  const [theme, setTheme] = useState<Theme>(() => readPrefs().theme);
  const [panel, setPanel] = useState<'none' | 'toc' | 'search' | 'display'>('none');
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    dialogRef.current?.showModal();
    void sendCatalogEvent({type: 'sample_open', id: bookId});
    let active = true;
    fetch(`/api/books/${encodeURIComponent(bookId)}/sample`)
      .then(async (response) => {
        if (!response.ok) throw new Error('unavailable');
        return response.json() as Promise<Sample>;
      })
      .then((data) => {
        if (!active) return;
        setSample(data);
        setState('ready');
      })
      .catch(() => active && setState('error'));
    return () => {
      active = false;
    };
  }, [bookId]);

  useEffect(() => {
    try {
      localStorage.setItem(prefsKey, JSON.stringify({fontIndex, theme}));
    } catch {
      // Preferences are optional.
    }
  }, [fontIndex, theme]);

  const spreadWidth = useCallback(() => (viewportRef.current?.clientWidth ?? 0) + gap, []);

  // Recalculate pagination whenever layout inputs change.
  const paginate = useCallback(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return;
    const width = spreadWidth();
    const count = Math.max(1, Math.round((content.scrollWidth + gap) / width));
    setPageCount(count);
    setPage((current) => Math.min(current, count - 1));
  }, [spreadWidth]);

  useLayoutEffect(() => {
    if (state !== 'ready' || !contentRef.current) return;
    const nodes = [...contentRef.current.querySelectorAll('h2, h3')];
    setHeadings(nodes.map((node, index) => {
      node.id = `reader-heading-${index}`;
      return {id: node.id, text: node.textContent?.trim() ?? '', level: node.tagName === 'H2' ? 2 : 3};
    }).filter((heading) => heading.text));
    paginate();
    const observer = new ResizeObserver(paginate);
    if (viewportRef.current) observer.observe(viewportRef.current);
    return () => observer.disconnect();
  }, [state, fontIndex, paginate]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (viewport) viewport.scrollTo({left: page * spreadWidth(), behavior: 'smooth'});
  }, [page, spreadWidth, fontIndex]);

  const go = useCallback((delta: number) => {
    setPage((current) => Math.min(Math.max(current + delta, 0), pageCount - 1));
  }, [pageCount]);

  function jumpTo(element: Element | null) {
    const viewport = viewportRef.current;
    if (!element || !viewport) return;
    const offset = (element as HTMLElement).offsetLeft;
    setPage(Math.min(Math.floor(offset / spreadWidth()), pageCount - 1));
    setPanel('none');
  }

  const [matches, setMatches] = useState<Array<{index: number; node: Element; excerpt: string}>>([]);

  function search(value: string) {
    setQuery(value);
    const term = value.trim().toLocaleLowerCase();
    if (term.length < 2 || !contentRef.current) {
      setMatches([]);
      return;
    }
    setMatches([...contentRef.current.querySelectorAll('p, li, h2, h3, h4, blockquote')]
      .filter((node) => node.textContent?.toLocaleLowerCase().includes(term))
      .slice(0, 30)
      .map((node, index) => {
        const text = node.textContent ?? '';
        const at = text.toLocaleLowerCase().indexOf(term);
        return {index, node, excerpt: `${at > 40 ? '…' : ''}${text.slice(Math.max(0, at - 40), at + term.length + 60)}…`};
      }));
  }

  const percent = pageCount > 1 ? Math.round((page / (pageCount - 1)) * 100) : 100;

  return (
    <dialog
      ref={dialogRef}
      className={`sample-reader sample-reader--${theme}`}
      aria-label={t('dialogLabel', {title})}
      onCancel={(event) => {
        event.preventDefault();
        if (panel !== 'none') setPanel('none');
        else onClose();
      }}
      onKeyDown={(event) => {
        if ((event.target as HTMLElement).tagName === 'INPUT') return;
        if (event.key === 'ArrowRight' || event.key === 'PageDown') go(1);
        if (event.key === 'ArrowLeft' || event.key === 'PageUp') go(-1);
      }}
    >
      <p className="sample-reader-banner">{t('sampleBanner')}</p>
      <header className="sample-reader-toolbar">
        <button className="sample-reader-back" type="button" onClick={onClose}>
          <span aria-hidden="true">‹</span> {t('backToStore')}
        </button>
        <h2 className="sample-reader-title">{sample?.title ?? title}</h2>
        <div className="sample-reader-tools">
          <button type="button" aria-label={t('contents')} aria-pressed={panel === 'toc'}
            onClick={() => setPanel(panel === 'toc' ? 'none' : 'toc')}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" /></svg>
          </button>
          <button type="button" aria-label={t('search')} aria-pressed={panel === 'search'}
            onClick={() => setPanel(panel === 'search' ? 'none' : 'search')}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></svg>
          </button>
          <button type="button" className="sample-reader-aa" aria-label={t('display')} aria-pressed={panel === 'display'}
            onClick={() => setPanel(panel === 'display' ? 'none' : 'display')}>
            Aa
          </button>
        </div>
      </header>

      {panel === 'toc' && (
        <nav className="sample-reader-panel" aria-label={t('contents')}>
          <h3>{t('contents')}</h3>
          {headings.length === 0 ? <p>{t('noContents')}</p> : (
            <ol>
              {headings.map((heading) => (
                <li key={heading.id} className={heading.level === 3 ? 'is-sub' : undefined}>
                  <button type="button" onClick={() => jumpTo(document.getElementById(heading.id))}>{heading.text}</button>
                </li>
              ))}
            </ol>
          )}
        </nav>
      )}
      {panel === 'search' && (
        <div className="sample-reader-panel" role="search">
          <label>
            <span className="visually-hidden">{t('searchLabel')}</span>
            <input autoFocus type="search" value={query} maxLength={80} placeholder={t('searchLabel')}
              onChange={(event) => search(event.target.value)} />
          </label>
          {query.trim().length >= 2 && (
            <p aria-live="polite">{t('matches', {count: matches.length})}</p>
          )}
          <ol>
            {matches.map((match) => (
              <li key={match.index}>
                <button type="button" onClick={() => jumpTo(match.node)}>{match.excerpt}</button>
              </li>
            ))}
          </ol>
        </div>
      )}
      {panel === 'display' && (
        <div className="sample-reader-panel sample-reader-display" role="group" aria-label={t('display')}>
          <div className="sample-reader-font">
            <span>{t('textSize')}</span>
            <button type="button" aria-label={t('smaller')} disabled={fontIndex === 0}
              onClick={() => setFontIndex((index) => Math.max(0, index - 1))}>A−</button>
            <button type="button" aria-label={t('larger')} disabled={fontIndex === fontSizes.length - 1}
              onClick={() => setFontIndex((index) => Math.min(fontSizes.length - 1, index + 1))}>A+</button>
          </div>
          <div className="sample-reader-themes">
            <span>{t('theme')}</span>
            {(['light', 'sepia', 'dark'] as const).map((option) => (
              <button key={option} type="button" className={`theme-${option}`} aria-pressed={theme === option}
                onClick={() => setTheme(option)}>{t(`theme_${option}`)}</button>
            ))}
          </div>
        </div>
      )}

      <div className="sample-reader-stage">
        <button className="sample-reader-turn sample-reader-turn--prev" type="button" aria-label={t('previousPage')}
          disabled={page === 0} onClick={() => go(-1)}>
          <span aria-hidden="true">‹</span>
        </button>
        <div className="sample-reader-viewport" ref={viewportRef}>
          {state === 'loading' && <p className="sample-reader-status">{t('loading')}</p>}
          {state === 'error' && <p className="sample-reader-status">{t('unavailable')}</p>}
          {state === 'ready' && sample && (
            <div
              ref={contentRef}
              className="sample-reader-content"
              lang={sample.language}
              dir="auto"
              style={{fontSize: `${fontSizes[fontIndex]}px`, columnGap: `${gap}px`}}
              dangerouslySetInnerHTML={{__html: sample.html}}
            />
          )}
        </div>
        <button className="sample-reader-turn sample-reader-turn--next" type="button" aria-label={t('nextPage')}
          disabled={page >= pageCount - 1} onClick={() => go(1)}>
          <span aria-hidden="true">›</span>
        </button>
      </div>

      <footer className="sample-reader-footer">
        <input
          type="range"
          min={0}
          max={Math.max(0, pageCount - 1)}
          value={page}
          aria-label={t('location')}
          aria-valuetext={t('locationValue', {current: page + 1, total: pageCount, percent})}
          onChange={(event) => setPage(Number(event.target.value))}
          style={{'--reader-progress': `${percent}%`} as React.CSSProperties}
        />
        <p>{t('locationValue', {current: page + 1, total: pageCount, percent})}</p>
        {page >= pageCount - 1 && state === 'ready' && <p className="sample-reader-end">{t('endOfSample')}</p>}
      </footer>
    </dialog>
  );
}

