import React from 'react';
import { useMovies } from '../hooks/useMovies';
import { MovieCard } from '../components/MovieCard';
import { Hero } from '../components/Hero';
import '../styles/Home.css';

export function Home() {
  const { movies: popular, loading: loadingPopular } = useMovies('popular', 1);
  const { movies: topRated } = useMovies('top-rated', 1);
  const { movies: upcoming } = useMovies('upcoming', 1);

  const handlePlay = (movie) => {
    console.log('Play:', movie);
    // Redirect to player page
  };

  const handleFavorite = (movie) => {
    console.log('Add to favorites:', movie);
  };

  return (
    <div className="home">
      {popular.length > 0 && <Hero movies={popular.slice(0, 5)} />}

      <section className="movies-section">
        <h2>🔥 Популярные</h2>
        <div className="movies-grid">
          {popular.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onPlay={handlePlay}
              onFavorite={handleFavorite}
            />
          ))}
        </div>
      </section>

      <section className="movies-section">
        <h2>⭐ Высокие рейтинги</h2>
        <div className="movies-grid">
          {topRated.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onPlay={handlePlay}
              onFavorite={handleFavorite}
            />
          ))}
        </div>
      </section>

      <section className="movies-section">
        <h2>🎬 Скоро в кинотеатре</h2>
        <div className="movies-grid">
          {upcoming.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onPlay={handlePlay}
              onFavorite={handleFavorite}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
