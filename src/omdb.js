const API = 'https://www.omdbapi.com/';
export const PAGE_SIZE = 10; // decided by OMDb

/** A problem that the page can explain. `code` is noKey, badKey, limit, tooMany or offline. */
export class SearchProblem extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

async function ask(key, values, signal) {
  if (!key) throw new SearchProblem('noKey');
  const query = new URLSearchParams({ apikey: key });
  for (const [name, value] of Object.entries(values)) {
    if (value) query.set(name, value);
  }
  let reply;
  try {
    reply = await (await fetch(`${API}?${query}`, { signal })).json();
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new SearchProblem('offline');
  }
  if (reply.Response !== 'False') return reply;

  const text = reply.Error ?? '';
  if (/not found|incorrect imdb id/i.test(text)) return null;
  if (/limit/i.test(text)) throw new SearchProblem('limit');
  if (/api key/i.test(text)) throw new SearchProblem('badKey');
  if (/too many/i.test(text)) throw new SearchProblem('tooMany');
  throw new SearchProblem('offline');
}

/** OMDb writes "N/A" where it knows nothing. */
const known = (value) => (value && value !== 'N/A' ? value : '');

const toMovie = (item) => ({
  id: item.imdbID,
  title: item.Title,
  year: known(item.Year),
  type: item.Type,
  poster: known(item.Poster).replace(/^http:/, 'https:'),
});

/** One page of results, and how many there are in total. */
export async function searchMovies(
  key,
  { title, type, year, page = 1 },
  signal,
) {
  const reply = await ask(
    key,
    { s: title.trim(), type, y: year, page },
    signal,
  );
  if (!reply) return { movies: [], total: 0 };
  // The same film can be in the list twice
  const movies = new Map(
    reply.Search.map((item) => [item.imdbID, toMovie(item)]),
  );
  return { movies: [...movies.values()], total: Number(reply.totalResults) };
}

export async function getMovie(key, id, signal) {
  const item = await ask(key, { i: id, plot: 'full' }, signal);
  if (!item) return null;
  return {
    ...toMovie(item),
    rating: known(item.imdbRating),
    votes: known(item.imdbVotes),
    plot: known(item.Plot),
    facts: [
      ['Released', item.Released],
      ['Length', item.Runtime],
      ['Genre', item.Genre],
      ['Director', item.Director],
      ['Actors', item.Actors],
      ['Language', item.Language],
      ['Country', item.Country],
      ['Rated', item.Rated],
      ['Seasons', item.totalSeasons],
      ['Awards', item.Awards],
    ].filter(([, value]) => known(value)),
  };
}
