import { useCallback, useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid';
import SearchBar from '../components/SearchBar';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genreId, setGenreId] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [genres, setGenres] = useState([]);

  useEffect(() => {
    let active = true;

    async function fetchGenres() {
      try {
        const res = await fetch(`${API_URL}/genres`);
        if (!res.ok) return;
        const data = await res.json();
        if (active) {
          setGenres(Array.isArray(data) ? data : data.data ?? []);
        }
      } catch {
        // Non-blocking if genres fail to load; grid still works
      }
    }

    fetchGenres();
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = useCallback((query) => {
    setSearch(query);
  }, []);

  return (
    <main className="catalog-page">
      <header className="catalog-header">
        <h1>Library Catalog</h1>
        <p>Browse available titles, filter by genre, or search by title or author.</p>
      </header>

      <section className="catalog-controls" aria-label="Catalog filters">
        <SearchBar value={search} onSearch={handleSearch} />

        <label className="filter-control">
          <span>Genre</span>
          <select value={genreId} onChange={(e) => setGenreId(e.target.value)}>
            <option value="">All Genres</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
        </label>

        <label className="filter-control">
          <span>Sort by</span>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="">Newest</option>
            <option value="title">Title (A–Z)</option>
            <option value="author">Author (A–Z)</option>
          </select>
        </label>
      </section>

      <BookGrid genreId={genreId} search={search} sortBy={sortBy} />
    </main>
  );
}
