/**
 * useLocalStorage — useState that persists its value in localStorage.
 *
 * Usage:
 *   const [theme, setTheme] = useLocalStorage('theme', 'light');
 *
 * @param {string} key           — localStorage key
 * @param {any}    initialValue  — value used when the key does not exist yet
 */

import { useState } from 'react';

function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item !== null ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore =
        value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`useLocalStorage: could not set key "${key}"`, error);
    }
  };

  return [storedValue, setValue];
}

export default useLocalStorage;
