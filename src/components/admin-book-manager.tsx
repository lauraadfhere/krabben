'use client';

import Image from 'next/image';
import Link from 'next/link';
import {useTranslations} from 'next-intl';
import {useState} from 'react';
import {coverImageUrl, type BookDocument} from '@/lib/store/types';

type Props = {
  locale: string;
  books: BookDocument[];
  appwrite: {
    endpoint: string;
    projectId: string;
    bookCoversBucketId: string;
  };
  labels: {
    inventory: string;
    addBook: string;
    totalInventory: string;
    backToAdmin: string;
    noBooks: string;
    ebooks: string;
    paperbacks: string;
    notebooks: string;
    editBook: string;
    draft: string;
    published: string;
    book: string;
    notebook: string;
    ebook: string;
    paperback: string;
  };
};

type Group = 'ebooks' | 'paperbacks' | 'notebooks';

function groupBooks(books: BookDocument[], group: Group) {
  return books.filter((book) => {
    if (book.categories.includes('notebook')) return group === 'notebooks';
    return book.format === 'ebook' ? group === 'ebooks' : group === 'paperbacks';
  });
}

export function AdminBookManager({locale, books, appwrite, labels}: Props) {
  const catalogT = useTranslations('AdminCatalog');
  const [filter, setFilter] = useState<Group | 'all'>('all');
  const groups: {id: Group; label: string}[] = [
    {id: 'ebooks', label: labels.ebooks},
    {id: 'paperbacks', label: labels.paperbacks},
    {id: 'notebooks', label: labels.notebooks}
  ];
  const filteredGroups = filter === 'all'
    ? groups
    : groups.filter((group) => group.id === filter);

  return (
    <section className="admin-book-manager" aria-labelledby="admin-book-manager-title">
      <div className="admin-book-manager-heading">
        <div>
          <h1 id="admin-book-manager-title">{labels.inventory}</h1>
          <p>{labels.totalInventory}</p>
        </div>
        <div className="admin-book-manager-actions">
          <Link className="portal-secondary-button" href={`/${locale}/admin`}>{labels.backToAdmin}</Link>
          <Link className="portal-primary-button" href={`/${locale}/admin/books/new`}>{labels.addBook}</Link>
        </div>
      </div>
      <div className="admin-book-filters" role="group" aria-label={labels.inventory}>
        <button
          type="button"
          className={filter === 'all' ? 'is-active' : ''}
          aria-pressed={filter === 'all'}
          onClick={() => setFilter('all')}
        >
          {labels.inventory} <span>{books.length}</span>
        </button>
        {groups.map(({id, label}) => (
          <button
            type="button"
            className={filter === id ? 'is-active' : ''}
            aria-pressed={filter === id}
            key={id}
            onClick={() => setFilter(id)}
          >
            {label} <span>{groupBooks(books, id).length}</span>
          </button>
        ))}
      </div>
      {filteredGroups.map(({id, label}) => {
        const items = groupBooks(books, id);
        return (
          <section className="admin-book-group" key={id} aria-labelledby={`book-group-${id}`}>
            <header>
              <h2 id={`book-group-${id}`}>{label}</h2>
              <span>{items.length}</span>
            </header>
            {items.length === 0 ? (
              <p className="shelf-message">{labels.noBooks}</p>
            ) : (
              <div className="admin-book-catalog-list">
                {items.map((book) => (
                  <article className="admin-book-catalog-row" key={book.$id}>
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
                    <div className="admin-book-catalog-info">
                      <strong>{book.title}</strong>
                      <span>{book.author}</span>
                      <span>
                        {book.categories.includes('notebook')
                          ? labels.notebook
                          : book.format === 'ebook' ? labels.ebook : labels.paperback}
                        {' · '}
                        {book.status === 'published' ? labels.published : book.status === 'draft' ? labels.draft : catalogT(`values.${book.status}`)}
                      </span>
                    </div>
                    <Link
                      className="admin-book-edit-link"
                      href={`/${locale}/admin/books/${encodeURIComponent(book.$id)}`}
                    >
                      {labels.editBook}
                      <span className="visually-hidden">: {book.title}</span>
                    </Link>
                    <Link
                      className="admin-book-edit-link"
                      href={`/${locale}/admin/books/${encodeURIComponent(book.$id)}/discovery`}
                    >
                      {catalogT('discoveryLink')}
                      <span className="visually-hidden">: {book.title}</span>
                    </Link>
                  </article>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </section>
  );
}
