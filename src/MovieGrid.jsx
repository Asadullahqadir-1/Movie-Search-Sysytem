import Poster from './Poster.jsx';

export default function MovieGrid({ movies, onOpen, watchlist, onToggle }) {
  return (
    <ul className="grid">
      {movies.map((movie) => (
        <li key={movie.id} className="card">
          <button className="open" onClick={() => onOpen(movie)}>
            <Poster movie={movie} />
            <h3>{movie.title}</h3>
          </button>
          <p>
            {movie.year} {movie.type === 'series' && 'Series'}
          </p>
          <button
            className="keep"
            aria-pressed={watchlist.some(({ id }) => id === movie.id)}
            aria-label={`${movie.title} on my watchlist`}
            onClick={() => onToggle(movie)}
          >
            {watchlist.some(({ id }) => id === movie.id)
              ? 'On my list'
              : 'Add to list'}
          </button>
        </li>
      ))}
    </ul>
  );
}
