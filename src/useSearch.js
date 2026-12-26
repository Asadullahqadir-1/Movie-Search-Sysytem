import { useEffect, useRef, useState } from 'react';
import { PAGE_SIZE, searchMovies } from './omdb.js';

const WAIT = 400; // so that typing a word costs one request, not one for each letter
const NOTHING = {
  movies: [],
  total: 0,
  page: 1,
  problem: '',
  isLoading: false,
};

/** The films for a title. An older search never overwrites the result of a newer one. */
export function useSearch(key, { title, type = '', year = '' }) {
  const [state, setState] = useState(NOTHING);
  const current = useRef(null); // stops every request of the search on the screen
  const isYear = !year || /^(18|19|20)\d\d$/.test(year); // not while a year is half typed
  const isReady = key && title.trim().length > 1 && isYear;

  useEffect(() => {
    if (!isReady) {
      setState(NOTHING);
      return;
    }
    const controller = new AbortController();
    current.current = controller;
    setState((old) => ({ ...old, isLoading: true }));
    const timer = setTimeout(async () => {
      try {
        const found = await searchMovies(
          key,
          { title, type, year },
          controller.signal,
        );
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
  }, [key, title, type, year, isReady]);

  async function loadMore() {
    const { signal } = current.current;
    const page = state.page + 1;
    setState((old) => ({ ...old, isLoading: true, problem: '' }));
    try {
      const { movies } = await searchMovies(
        key,
        { title, type, year, page },
        signal,
      );
      if (signal.aborted) return;
      setState((old) => {
        const known = new Set(old.movies.map(({ id }) => id));
        const added = movies.filter(({ id }) => !known.has(id));
        return {
          ...old,
          movies: [...old.movies, ...added],
          page,
          isLoading: false,
        };
      });
    } catch (error) {
      if (signal.aborted) return;
      const problem = error.code ?? 'offline';
      setState((old) => ({ ...old, problem, isLoading: false }));
    }
  }

  // OMDb counts doubles too, so the number of pages says whether there is more, not the number of films
  const hasMore = state.total > state.page * PAGE_SIZE;
  return { ...state, hasMore, loadMore };
}
