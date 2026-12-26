import { expect, it, vi } from 'vitest';
import { getMovie, searchMovies } from './omdb.js';

const reply = (body) =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue({ json: async () => body });
const item = {
  imdbID: 'tt1',
  Title: 'A Film',
  Year: '2015',
  Type: 'movie',
  Poster: 'http://img.example/a.jpg',
};
const title = 'film';

it('returns a page of results without doubles', async () => {
  const fetch = reply({ Search: [item, item], totalResults: '12' });
  const movie = {
    id: 'tt1',
    title: 'A Film',
    year: '2015',
    type: 'movie',
    poster: 'https://img.example/a.jpg',
  };
  expect(await searchMovies('k&y', { title: ' film ', type: '' })).toEqual({
    movies: [movie],
    total: 12,
  });
  const sent = new URL(fetch.mock.calls[0][0]).searchParams;
  expect(Object.fromEntries(sent)).toEqual({
    apikey: 'k&y',
    s: 'film',
    page: '1',
  });
});

it('treats "not found" as an empty list, not as a problem', async () => {
  reply({ Response: 'False', Error: 'Movie not found!' });
  expect(await searchMovies('k', { title })).toEqual({ movies: [], total: 0 });
});

it.each([
  ['Invalid API key!', 'badKey'],
  ['Request limit reached!', 'limit'],
  ['Too many results.', 'tooMany'],
  ['Something else', 'offline'],
])('explains "%s"', async (Error, code) => {
  reply({ Response: 'False', Error });
  await expect(searchMovies('k', { title })).rejects.toMatchObject({ code });
});

it('explains a missing key and a missing connection', async () => {
  await expect(searchMovies('', { title })).rejects.toMatchObject({
    code: 'noKey',
  });
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('failed'));
  await expect(searchMovies('k', { title })).rejects.toMatchObject({
    code: 'offline',
  });
});

it('leaves out facts that OMDb does not know', async () => {
  reply({
    ...item,
    Poster: 'N/A',
    Plot: 'N/A',
    imdbRating: '6.9',
    Runtime: '170 min',
    Awards: 'N/A',
  });
  expect(await getMovie('k', 'tt1')).toMatchObject({
    poster: '',
    plot: '',
    rating: '6.9',
    facts: [['Length', '170 min']],
  });
});
