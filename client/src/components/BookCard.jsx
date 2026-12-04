import { Link } from 'react-router-dom';
import { useReadingList } from '../hooks/useReadingList';

export default function BookCard({ book }) {
  const { books, addBook, removeBook } = useReadingList();
  const isSaved = books.some((item) => String(item.id) === String(book.id));

  function handleToggleList() {
    if (isSaved) {
      removeBook(book.id);
    } else {
      addBook(book);
    }
  }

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
        <button type="button" onClick={handleToggleList} className="reading-list-btn">
          {isSaved ? 'Remove from List' : 'Add to Reading List'}
        </button>
      </div>
    </article>
  );
}
