import { useState } from 'react';

/** The poster, or the title on a plain card when OMDb has no picture or the picture is gone. */
export default function Poster({ movie }) {
  const [isBroken, setIsBroken] = useState(false);
  if (!movie.poster || isBroken) {
    return (
      <span className="poster no-poster" aria-hidden="true">
        {movie.title}
      </span>
    );
  }
  return (
    <img
      className="poster"
      src={movie.poster}
      alt=""
      loading="lazy"
      onError={() => setIsBroken(true)}
    />
  );
}
