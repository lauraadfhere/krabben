'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore
} from 'react';

export type SavedBook = {
  bookId: string;
  title: string;
  author: string;
};

type SavedBooksContextValue = {
  books: SavedBook[];
  isReady: boolean;
  toggleBook: (book: SavedBook) => void;
  removeBook: (bookId: string) => void;
};

const storageKey = 'krabben-saved-books';
const SavedBooksContext = createContext<SavedBooksContextValue | null>(null);
type SavedBooksSnapshot = {books: SavedBook[]; isReady: boolean};
const serverSnapshot: SavedBooksSnapshot = {books: [], isReady: false};
let savedBooksSnapshot = serverSnapshot;
const listeners = new Set<() => void>();

function isSavedBook(value: unknown): value is SavedBook {
  return (
    typeof value === 'object' &&
    value !== null &&
    'bookId' in value &&
    typeof value.bookId === 'string' &&
    value.bookId.length > 0 &&
    value.bookId.length <= 64 &&
    'title' in value &&
    typeof value.title === 'string' &&
    value.title.length > 0 &&
    value.title.length <= 256 &&
    'author' in value &&
    typeof value.author === 'string' &&
    value.author.length <= 256
  );
}

function readStoredBooks(): SavedBook[] {
  try {
    const stored = localStorage.getItem(storageKey);
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];

    const seen = new Set<string>();
    return parsed.filter(isSavedBook).filter((book) => {
      if (seen.has(book.bookId)) return false;
      seen.add(book.bookId);
      return true;
    }).slice(0, 100);
  } catch {
    return [];
  }
}

function updateSavedBooksSnapshot(books: SavedBook[]) {
  savedBooksSnapshot = {books, isReady: true};
  listeners.forEach((listener) => listener());
}

function publishSavedBooks(books: SavedBook[]) {
  updateSavedBooksSnapshot(books);
  try {
    localStorage.setItem(storageKey, JSON.stringify(books));
  } catch (error) {
    console.error('Unable to persist saved books in this browser.', error);
  }
}

function subscribeToSavedBooks(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function initializeSavedBooks() {
  if (savedBooksSnapshot.isReady) return;
  updateSavedBooksSnapshot(readStoredBooks());
}

export function SavedBooksProvider({children}: {children: React.ReactNode}) {
  const {books, isReady} = useSyncExternalStore(
    subscribeToSavedBooks,
    () => savedBooksSnapshot,
    () => serverSnapshot
  );

  useEffect(() => {
    initializeSavedBooks();
  }, []);

  useEffect(() => {
    function syncSavedBooks(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) {
        updateSavedBooksSnapshot(readStoredBooks());
      }
    }
    window.addEventListener('storage', syncSavedBooks);
    return () => window.removeEventListener('storage', syncSavedBooks);
  }, []);

  const value = useMemo<SavedBooksContextValue>(() => ({
    books,
    isReady,
    toggleBook(book) {
      if (!isReady || !isSavedBook(book)) return;
      if (books.some((savedBook) => savedBook.bookId === book.bookId)) {
        publishSavedBooks(books.filter((savedBook) => savedBook.bookId !== book.bookId));
        return;
      }
      if (books.length < 100) publishSavedBooks([...books, book]);
    },
    removeBook(bookId) {
      publishSavedBooks(books.filter((book) => book.bookId !== bookId));
    }
  }), [books, isReady]);

  return <SavedBooksContext.Provider value={value}>{children}</SavedBooksContext.Provider>;
}

export function useSavedBooks() {
  const context = useContext(SavedBooksContext);
  if (!context) throw new Error('useSavedBooks must be used inside SavedBooksProvider.');
  return context;
}
