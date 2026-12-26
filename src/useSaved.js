import { useEffect, useState } from 'react';

/** Like useState, but the value is still there after the page was closed. */
export function useSaved(name, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(name)) ?? initial;
    } catch {
      return initial; // not allowed in some private windows, or damaged
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(name, JSON.stringify(value));
    } catch {
      // The app still works until the page is closed
    }
  }, [name, value]);
  return [value, setValue];
}
