import Poster from './Poster.jsx';

export default function MovieGrid({ movies }) {
  return (
    <ul className="grid">
      {movies.map((movie) => (
        <li key={movie.id} className="card">
          <Poster movie={movie} />
          <h3>{movie.title}</h3>
          <p>
            {movie.year} {movie.type === 'series' && 'Series'}
          </p>
        </li>
      ))}
    </ul>
  );
}
