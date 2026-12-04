import { useEffect, useMemo, useState } from 'react';
import BookCard from './BookCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function SkeletonGrid() {
  return (
    <div className="book-grid" aria-busy="true" aria-label="Loading books">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="book-card skeleton-card">
          <div className="skeleton-line skeleton-badge" />
          <div className="skeleton-line skeleton-title" />
          <div className="skeleton-line skeleton-text" />
        </div>
      ))}
    </div>
  );
}

export default function BookGrid({ genreId = '', search = '', sortBy = '' }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBooks() {
      setLoading(true);
      setError('');

      try {
        const params = new URLSearchParams({ limit: '50' });
        if (genreId) params.set('genreId', String(genreId));
        if (search) params.set('search', search);

        const response = await fetch(`${API_URL}/books?${params.toString()}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Failed to load books (${response.status})`);
        }

        const payload = await response.json();
        const list = Array.isArray(payload) ? payload : payload.data ?? [];
        setBooks(list);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load books.');
          setBooks([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBooks();
    return () => controller.abort();
  }, [genreId, search]);

  const sortedBooks = useMemo(() => {
    if (!sortBy) return books;
    return [...books].sort((a, b) =>
      String(a[sortBy] ?? '').localeCompare(String(b[sortBy] ?? ''), undefined, {
        sensitivity: 'base',
      })
    );
  }, [books, sortBy]);

  if (loading) {
    return <SkeletonGrid />;
  }

  if (error) {
    return (
      <div className="state-box state-error" role="alert">
        <p>{error}</p>
      </div>
    );
  }

  if (sortedBooks.length === 0) {
    return (
      <div className="state-box state-empty">
        <p>No books match your current search or genre filter.</p>
      </div>
    );
  }

  return (
    <div className="book-grid">
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
