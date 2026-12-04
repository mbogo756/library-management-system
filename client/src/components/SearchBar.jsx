import { useEffect, useState } from 'react';

export default function SearchBar({ initialValue = '', onSearch, placeholder = 'Search by title or author...' }) {
  const [inputValue, setInputValue] = useState(initialValue);

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(inputValue.trim());
    }, 300);

    return () => clearTimeout(timer);
  }, [inputValue, onSearch]);

  return (
    <div className="search-bar">
      <input
        type="search"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder={placeholder}
        aria-label="Search books by title or author"
      />
      {inputValue && (
        <button
          type="button"
          onClick={() => {
            setInputValue('');
            onSearch('');
          }}
        >
          Clear
        </button>
      )}
    </div>
  );
}
