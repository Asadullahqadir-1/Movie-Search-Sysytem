import { useEffect, useState } from 'react';
import { searchMovies } from './omdb.js';

const WAIT = 400; // so that typing a word costs one request, not one for each letter
const NOTHING = { movies: [], total: 0, problem: '', isLoading: false };

/** The films for a title. An older search never overwrites the result of a newer one. */
export function useSearch(key, title) {
  const [state, setState] = useState(NOTHING);
  const isReady = key && title.trim().length > 1;

  useEffect(() => {
    if (!isReady) {
      setState(NOTHING);
      return;
    }
    const controller = new AbortController();
    setState((old) => ({ ...old, isLoading: true }));
    const timer = setTimeout(async () => {
      try {
        const found = await searchMovies(key, { title }, controller.signal);
        setState({ ...NOTHING, ...found, isDone: true });
      } catch (error) {
        if (controller.signal.aborted) return;
        setState({ ...NOTHING, problem: error.code ?? 'offline' });
      }
    }, WAIT);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, title, isReady]);

  return state;
}
