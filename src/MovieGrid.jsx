import Poster from './Poster.jsx';

export default function MovieGrid({ movies, onOpen }) {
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
        </li>
      ))}
    </ul>
  );
}
