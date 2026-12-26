# Movie Search

Search films and series, read the details and keep a list of what to watch. Built with React and the
free [OMDb](https://www.omdbapi.com) database.

![Results for the word lantern, with one film on the watchlist](docs/search.png)

![The details of one film in a window over the results](docs/details.png)

The films in the pictures are invented. With a key you see real films with their posters.

## Run it

You need [Node.js 22](https://nodejs.org) and a [free OMDb key](https://www.omdbapi.com/apikey.aspx),
which allows 1,000 searches a day.

```
npm install
npm run dev
```

The page asks for the key once and keeps it in your browser. To set it for everybody who runs your copy,
write `VITE_OMDB_KEY=your-key` into a file called `.env`. **A key in a published page can be read by
every visitor**, so do that only on your own computer.

## What it does

- Searches while you type, and waits until you stop, so a word costs one search
- Filters by films, series and year
- Loads more results with one button
- Shows the rating, plot, actors and other facts of a film
- Keeps a watchlist in your browser
- Puts the search into the address, so you can bookmark or share it
- Says what is wrong: no key, wrong key, daily limit reached, no connection

## How it works

- `src/omdb.js` talks to OMDb and turns its replies and errors into something simple.
- `src/useSearch.js` waits, cancels old searches and adds more pages.
- `src/useQuery.js` keeps the search and the address the same.

## Limits

- OMDb needs at least two letters, and finds titles only, not actors.
- The watchlist stays in one browser.
- The tests (`npm test`) use invented replies instead of the real OMDb.

## History

The first version of this app was made with Create React App, but only its screenshots were uploaded here.
This version is written from scratch.
