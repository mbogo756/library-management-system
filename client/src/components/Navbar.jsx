import { Link } from 'react-router-dom';
import { useReadingList } from '../hooks/useReadingList';

export default function Navbar() {
  const { count } = useReadingList();

  return (
    <header className="navbar">
      <nav aria-label="Main navigation" className="nav-links">
        <Link to="/" className="nav-brand">
          Library Catalog
        </Link>
        <Link to="/bookings/new">Book a Space</Link>
        <Link to="/admin/borrow-requests">Admin</Link>
        <Link to="/login">Login</Link>
        <Link to="/register">Register</Link>
        <span className="reading-list-badge" aria-live="polite">
          Reading List ({count})
        </span>
      </nav>
    </header>
  );
}
