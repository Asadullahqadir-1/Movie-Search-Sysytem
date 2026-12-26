import { useEffect, useState } from 'react';

const NAMES = ['title', 'type', 'year'];

function read() {
  const address = new URLSearchParams(location.search);
  return Object.fromEntries(
    NAMES.map((name) => [name, address.get(name) ?? '']),
  );
}

/** The search, which is also in the address of the page. So a search can be bookmarked and shared. */
export function useQuery() {
  const [query, setQuery] = useState(read);

  useEffect(() => {
    const address = new URLSearchParams();
    for (const name of NAMES) if (query[name]) address.set(name, query[name]);
    // Replaces the address, because a step back for every letter would be a nuisance
    const text = address.toString();
    history.replaceState(null, '', text ? `?${text}` : location.pathname);
  }, [query]);

  return [query, (values) => setQuery((old) => ({ ...old, ...values }))];
}
