import React from 'react';
import MovieList from './MovieList';

export default function App() {
  return (
    <main className="page-shell">
      <header className="hero">
        <p className="eyebrow">MOVIE PICTURE</p>
        <h1>Movie List</h1>
        <p className="subtitle">A simple catalog of movies served by the Movie Picture API.</p>
      </header>
      <MovieList />
      <footer>Movie Picture · CI/CD demonstration application</footer>
    </main>
  );
}
