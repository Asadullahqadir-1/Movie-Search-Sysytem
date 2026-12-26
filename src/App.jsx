import { useState } from 'react';
import Details from './Details.jsx';
import KeyForm from './KeyForm.jsx';
import MovieGrid from './MovieGrid.jsx';
import SearchBar from './SearchBar.jsx';
import { useSaved } from './useSaved.js';
import { useSearch } from './useSearch.js';

const PROBLEMS = {
  limit:
    'This key has used its 1,000 free searches for today. Try again tomorrow.',
  tooMany: 'Too many films match. Type a longer title.',
  offline: 'OMDb cannot be reached. Check your connection and try again.',
};

export default function App() {
  const [savedKey, setSavedKey] = useSaved('omdb-key', '');
  const key = savedKey || import.meta.env.VITE_OMDB_KEY || '';
  const [query, setQuery] = useState({ title: '', type: '', year: '' });
  const change = (values) => setQuery((old) => ({ ...old, ...values }));
  const { movies, total, problem, isLoading, isDone, hasMore, loadMore } =
    useSearch(key, query);
  const [opened, setOpened] = useState(null);
  const needsKey = !key || problem === 'badKey';

  return (
    <>
      <header className="top">
        <h1>Movie Search</h1>
        <SearchBar query={query} onChange={change} />
      </header>
      <main>
        {needsKey && (
          <KeyForm problem={problem === 'badKey'} onSave={setSavedKey} />
        )}
        <p className="status" role="status">
          {isLoading && 'Searching'}
          {!isLoading && PROBLEMS[problem]}
          {!isLoading &&
            isDone &&
            !total &&
            `Nothing found for "${query.title.trim()}".`}
          {!isLoading && total > 0 && `${total.toLocaleString('en')} found`}
        </p>
        <MovieGrid movies={movies} onOpen={setOpened} />
        {hasMore && (
          <button
            className="main-button more"
            disabled={isLoading}
            onClick={loadMore}
          >
            {isLoading ? 'Loading' : 'Show more'}
          </button>
        )}
        {opened && (
          <Details
            omdbKey={key}
            movie={opened}
            onClose={() => setOpened(null)}
          />
        )}
      </main>
    </>
  );
}
