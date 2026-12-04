import { useContext } from 'react';
import { ReadingListContext } from '../context/readingListContext';

export function useReadingList() {
  const ctx = useContext(ReadingListContext);
  if (!ctx) {
    throw new Error('useReadingList must be used within a ReadingListProvider');
  }
  return ctx;
}
