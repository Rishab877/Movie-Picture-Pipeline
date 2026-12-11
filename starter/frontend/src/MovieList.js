import React, { useEffect, useState } from 'react';

const API_URL = process.env.REACT_APP_MOVIE_API_URL || 'http://localhost:5000';

export default function MovieList() {
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(`${API_URL.replace(/\/$/, '')}/movies`)
      .then((response) => {
        if (!response.ok) throw new Error(`API responded with ${response.status}`);
        return response.json();
      })
      .then((payload) => {
        if (active) setMovies(Array.isArray(payload.movies) ? payload.movies : []);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Unable to load movies.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  if (loading) return <p className="status">Loading movies…</p>;
  if (error) return <p className="status error">Could not load the catalog: {error}</p>;
  if (!movies.length) return <p className="status">No movies are available.</p>;

  return (
    <section aria-label="Movie catalog" className="movie-grid">
      {movies.map((movie) => (
        <article className="movie-card" key={movie.id}>
          <span className="movie-number">#{movie.id}</span>
          <h2>{movie.title}</h2>
        </article>
      ))}
    </section>
  );
}
