import { useEffect, useReducer } from 'react';
import { ReadingListContext } from './readingListContext';

const STORAGE_KEY = 'library_reading_list';

function initReadingList() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const book = action.payload;
      if (!book || book.id === undefined || book.id === null) return state;
      const exists = state.some((item) => String(item.id) === String(book.id));
      if (exists) return state;
      return [...state, book];
    }
    case 'REMOVE_BOOK': {
      const targetId = action.payload?.id ?? action.payload;
      return state.filter((item) => String(item.id) !== String(targetId));
    }
    case 'MERGE_LIST': {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      if (incoming.length === 0) return state;
      const merged = [...state];
      for (const book of incoming) {
        if (!book || book.id === undefined || book.id === null) continue;
        const exists = merged.some((item) => String(item.id) === String(book.id));
        if (!exists) merged.push(book);
      }
      return merged;
    }
    case 'CLEAR_LIST':
      return [];
    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [books, dispatch] = useReducer(readingListReducer, undefined, initReadingList);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    } catch {
      // Ignore storage quota or private mode errors
    }
  }, [books]);

  const addBook = (book) => dispatch({ type: 'ADD_BOOK', payload: book });
  const removeBook = (id) => dispatch({ type: 'REMOVE_BOOK', payload: id });
  const mergeList = (items) => dispatch({ type: 'MERGE_LIST', payload: items });
  const clearList = () => dispatch({ type: 'CLEAR_LIST' });

  return (
    <ReadingListContext.Provider
      value={{
        books,
        count: books.length,
        dispatch,
        addBook,
        removeBook,
        mergeList,
        clearList,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}
