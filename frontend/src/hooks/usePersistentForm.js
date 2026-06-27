import { useState, useEffect } from 'react';

/**
 * A custom hook to persist form data across page reloads and login redirects.
 * Utilizes sessionStorage so data is automatically cleared when the tab is closed, 
 * preventing cross-session stale data.
 * 
 * @param {string} key - Unique storage key for the form
 * @param {any} initialValue - Initial state of the form
 * @returns {[any, function, function]} - [state, setState, clearStorage]
 */
export const usePersistentForm = (key, initialValue) => {
  const [value, setValue] = useState(() => {
    try {
      const item = window.sessionStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('Error reading sessionStorage for', key, error);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.sessionStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Error writing to sessionStorage for', key, error);
    }
  }, [key, value]);

  const clearStorage = () => {
    window.sessionStorage.removeItem(key);
    setValue(initialValue);
  };

  return [value, setValue, clearStorage];
};
