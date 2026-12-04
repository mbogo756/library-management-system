import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchBook() {
      setLoading(true);
      setError('');

      try {
        const res = await fetch(`${API_URL}/books/${id}`, {
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error(res.status === 404 ? 'Book not found.' : `Failed to load book (${res.status})`);
        }

        const data = await res.json();
        setBook(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load book details.');
          setBook(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchBook();
    return () => controller.abort();
  }, [id]);

  return (
    <main className="book-detail-page">
      <div className="book-detail-nav">
        <Link to="/">&larr; Back to Catalog</Link>
      </div>

      {loading && <p className="state-box">Loading book details...</p>}

      {!loading && error && (
        <div className="state-box state-error" role="alert">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && book && (
        <article className="book-detail-card">
          {book.genre?.name && <span className="book-genre">{book.genre.name}</span>}
          <h1>{book.title}</h1>
          <p className="book-author">by {book.author}</p>

          <dl className="book-meta">
            <div>
              <dt>ISBN</dt>
              <dd>{book.isbn || 'N/A'}</dd>
            </div>
            <div>
              <dt>Total Copies</dt>
              <dd>{book.totalCopies ?? 1}</dd>
            </div>
            {book.genre?.description && (
              <div>
                <dt>Genre Description</dt>
                <dd>{book.genre.description}</dd>
              </div>
            )}
          </dl>
        </article>
      )}
    </main>
  );
}
