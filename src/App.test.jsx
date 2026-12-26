import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import App from './App.jsx';

// A key from somebody's own .env file must not change the tests
vi.stubEnv('VITE_OMDB_KEY', '');

it('asks for a key once and remembers it', () => {
  const { unmount } = render(<App />);
  fireEvent.change(screen.getByLabelText('Your OMDb key'), {
    target: { value: ' abc ' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Save key' }));
  expect(screen.queryByLabelText('Your OMDb key')).toBeNull();
  expect(localStorage.getItem('omdb-key')).toBe('"abc"');

  unmount();
  render(<App />);
  expect(screen.queryByLabelText('Your OMDb key')).toBeNull();
});

const film = (id, Title, more) => ({
  imdbID: id,
  Title,
  Year: '2015',
  Type: 'movie',
  Poster: 'N/A',
  ...more,
});

/** Answers every request with the result of `answer`, which gets the values that were sent. */
const omdb = (answer) =>
  vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => ({
    json: async () => answer(Object.fromEntries(new URL(url).searchParams)),
  }));

const type = (value) =>
  fireEvent.change(screen.getByRole('searchbox'), { target: { value } });

function open() {
  localStorage.setItem('omdb-key', '"abc"');
  return render(<App />);
}

it('searches once when the typing stops', async () => {
  const fetch = omdb(({ s }) => ({
    Search: [film('1', s)],
    totalResults: '1',
  }));
  open();
  ['b', 'ba', 'bat'].forEach(type);

  expect(
    await screen.findByRole('heading', { name: 'bat' }),
  ).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('status')).toHaveTextContent('1 found');
});

it('says that nothing was found, or what went wrong', async () => {
  let Error = 'Movie not found!';
  omdb(() => ({ Response: 'False', Error }));
  open();
  type('zzz');
  expect(
    await screen.findByText('Nothing found for "zzz".'),
  ).toBeInTheDocument();

  Error = 'Too many results.';
  type('the');
  expect(await screen.findByText(/Type a longer title/)).toBeInTheDocument();

  Error = 'Invalid API key!';
  type('then');
  expect(
    await screen.findByText('OMDb does not accept this key'),
  ).toBeInTheDocument();
});

it('shows the details of a film', async () => {
  const details = {
    Runtime: '170 min',
    imdbRating: '6.9',
    Plot: 'A family trip.',
  };
  omdb(({ i }) =>
    i
      ? film(i, 'Bat', details)
      : { Search: [film('tt1', 'Bat')], totalResults: '1' },
  );
  open();
  type('bat');
  fireEvent.click(await screen.findByRole('button', { name: 'Bat' }));

  expect(await screen.findByText('A family trip.')).toBeInTheDocument();
  expect(screen.getByText('170 min')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Close' }));
  expect(screen.queryByText('A family trip.')).toBeNull();
});

it('adds the next page below, and stops at the end', async () => {
  omdb(({ page }) => ({
    Search:
      page === '1' ? [film('1', 'One')] : [film('1', 'One'), film('2', 'Two')],
    totalResults: '12',
  }));
  open();
  type('bat');
  fireEvent.click(await screen.findByRole('button', { name: 'Show more' }));

  expect(
    await screen.findByRole('heading', { name: 'Two' }),
  ).toBeInTheDocument();
  expect(screen.getAllByRole('heading', { name: 'One' })).toHaveLength(1);
  expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull();
});

it('searches by kind and year, but not with half a year', async () => {
  const fetch = omdb(({ s, type, y }) => ({
    Search: [film('1', `${s} ${type} ${y}`)],
    totalResults: '1',
  }));
  open();
  type('bat');
  fireEvent.change(screen.getByLabelText('Kind'), {
    target: { value: 'series' },
  });
  const year = screen.getByLabelText('Year');
  fireEvent.change(year, { target: { value: '19' } });
  await new Promise((done) => setTimeout(done, 500));
  expect(fetch).not.toHaveBeenCalled();

  fireEvent.change(year, { target: { value: '19x66' } });
  expect(
    await screen.findByRole('heading', { name: 'bat series 1966' }),
  ).toBeInTheDocument();
});

it('keeps a watchlist, also after the page was closed', async () => {
  omdb(() => ({
    Search: [film('1', 'One'), film('2', 'Two')],
    totalResults: '2',
  }));
  const { unmount } = open();
  type('bat');
  fireEvent.click(
    await screen.findByRole('button', { name: 'Two on my watchlist' }),
  );
  unmount();

  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'My watchlist (1)' }));
  expect(screen.getByRole('heading', { name: 'Two' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'One' })).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: 'Two on my watchlist' }));
  expect(screen.getByText(/Nothing here yet/)).toBeInTheDocument();
});

it('puts the search into the address, so that it can be shared', async () => {
  omdb(({ s, type, y }) => ({
    Search: [film('1', `${s} ${type} ${y}`)],
    totalResults: '1',
  }));
  history.replaceState(null, '', '/?title=dil+se&type=movie&year=1998');
  open();
  expect(
    await screen.findByRole('heading', { name: 'dil se movie 1998' }),
  ).toBeInTheDocument();

  type('ندیم & co');
  expect(new URLSearchParams(location.search).get('title')).toBe('ندیم & co');
  expect(location.search).not.toContain('abc'); // never the key
});
