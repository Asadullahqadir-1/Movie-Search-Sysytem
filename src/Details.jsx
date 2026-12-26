import { useEffect, useRef, useState } from 'react';
import { getMovie } from './omdb.js';
import Poster from './Poster.jsx';

/** Everything about one film, in a window over the results. */
export default function Details({ omdbKey, movie, onClose }) {
  const dialog = useRef(null);
  const [details, setDetails] = useState(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    // The browser keeps the keyboard inside the window and closes it with Escape
    dialog.current.showModal?.();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    getMovie(omdbKey, movie.id, controller.signal)
      .then((found) => (found ? setDetails(found) : setHasFailed(true)))
      .catch(() => !controller.signal.aborted && setHasFailed(true));
    return () => controller.abort();
  }, [omdbKey, movie.id]);

  return (
    <dialog
      ref={dialog}
      open={!HTMLDialogElement.prototype.showModal || undefined}
      aria-labelledby="details-title"
      onClose={onClose}
      onClick={(event) => event.target === dialog.current && onClose()}
    >
      <div className="details">
        <Poster movie={movie} />
        <div>
          <h2 id="details-title">
            {movie.title} <span className="year">{movie.year}</span>
          </h2>
          {hasFailed && (
            <p>The details could not be loaded. Please try again.</p>
          )}
          {!details && !hasFailed && <p>Loading the details</p>}
          {details?.rating && (
            <p className="rating">
              <strong>{details.rating}</strong> of 10 on IMDb
              {details.votes && `, ${details.votes} votes`}
            </p>
          )}
          {details?.plot && <p>{details.plot}</p>}
          <dl>
            {details?.facts.map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="row">
            <a
              className="button"
              href={`https://www.imdb.com/title/${movie.id}/`}
              target="_blank"
              rel="noreferrer"
            >
              Open on IMDb
            </a>
            <button type="button" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
