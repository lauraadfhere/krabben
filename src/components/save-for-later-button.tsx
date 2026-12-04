'use client';

import {useSavedBooks} from '@/components/saved-books-context';

export function SaveForLaterButton({
  bookId,
  title,
  author,
  labels
}: {
  bookId: string;
  title: string;
  author: string;
  labels: {save: string; remove: string};
}) {
  const {books, isReady, toggleBook} = useSavedBooks();
  const isSaved = books.some((book) => book.bookId === bookId);

  return (
    <button
      className="save-for-later-button"
      type="button"
      aria-pressed={isSaved}
      disabled={!isReady}
      onClick={() => toggleBook({bookId, title, author})}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path d="M6 4.5h12v16l-6-4-6 4v-16Z" />
      </svg>
      {isSaved ? labels.remove : labels.save}
    </button>
  );
}
