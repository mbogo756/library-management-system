import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  return (
    <article className="book-card">
      <div className="book-card-header">
        {book.genre?.name && <span className="book-genre">{book.genre.name}</span>}
        <span className="book-copies">
          {book.totalCopies ?? 1} {(book.totalCopies ?? 1) === 1 ? 'copy' : 'copies'}
        </span>
      </div>

      <h2 className="book-title">
        <Link to={`/books/${book.id}`}>{book.title}</Link>
      </h2>

      <p className="book-author">by {book.author}</p>

      <div className="book-card-footer">
        <Link to={`/books/${book.id}`} className="book-details-link">
          View details
        </Link>
      </div>
    </article>
  );
}
