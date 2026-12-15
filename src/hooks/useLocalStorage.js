import { useEffect, useState } from 'react';

/**
 * Custom hook: like useState, but the value is also saved in localStorage.
 * Used to remember the last student ID typed in the vote form.
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = window.localStorage.getItem(key);
      return saved !== null ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage full or blocked: keep working with memory only
    }
  }, [key, value]);

  return [value, setValue];
}
