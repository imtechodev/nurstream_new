import React, { useEffect, useState } from 'react';
import { useMovies } from '../hooks/useMovies';
import { moviesAPI } from '../services/api';
import { MovieCard } from '../components/MovieCard';
import '../styles/Catalog.css';

export function Catalog() {
  const [page, setPage] = useState(1);
  const [selectedGenre, setSelectedGenre] = useState('');
  const [sortBy, setSortBy] = useState('popularity.desc');
  const [activeTrailer, setActiveTrailer] = useState(null);
  const [trailerTitle, setTrailerTitle] = useState('');
  
  const { movies, loading } = useMovies('popular', page);

  useEffect(() => {
    if (!activeTrailer) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setActiveTrailer(null);
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeTrailer]);

  const handlePlay = async (movie) => {
    try {
      const response = await moviesAPI.getDetails(movie.id);
      const videos = response.data?.videos?.results || [];
      const trailer = videos.find(
        (video) => video.site === 'YouTube' && video.type === 'Trailer' && video.key
      ) || videos.find((video) => video.site === 'YouTube' && video.key);

      if (!trailer) {
        alert('Трейлер пока недоступен для этого фильма');
        return;
      }

      setActiveTrailer(trailer.key);
      setTrailerTitle(movie.title || movie.name || 'Трейлер');
    } catch (error) {
      alert('Не удалось загрузить трейлер. Проверьте TMDB API ключ.');
    }
  };

  const handleFavorite = (movie) => {
    console.log('Add to favorites:', movie);
  };

  return (
    <div className="catalog">
      <div className="catalog-header">
        <h1>🎬 Каталог фильмов</h1>
        <p>Найдите ваш любимый фильм</p>
      </div>

      <div className="catalog-filters">
        <div className="filter-group">
          <label>Жанр:</label>
          <select value={selectedGenre} onChange={(e) => setSelectedGenre(e.target.value)}>
            <option value="">Все жанры</option>
            <option value="28">Боевик</option>
            <option value="35">Комедия</option>
            <option value="18">Драма</option>
            <option value="10751">Семейный</option>
            <option value="14">Фантастика</option>
            <option value="27">Ужасы</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Сортировка:</label>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="popularity.desc">По популярности</option>
            <option value="vote_average.desc">По рейтингу</option>
            <option value="release_date.desc">По дате выхода</option>
            <option value="title.asc">По названию (А-Я)</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : (
        <div className="movies-grid">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onPlay={handlePlay}
              onFavorite={handleFavorite}
            />
          ))}
        </div>
      )}

      <div className="pagination">
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          ← Предыдущая
        </button>
        <span>Страница {page}</span>
        <button onClick={() => setPage(page + 1)}>
          Следующая →
        </button>
      </div>

      {activeTrailer && (
        <div className="trailer-modal-overlay" onClick={() => setActiveTrailer(null)}>
          <div className="trailer-modal" onClick={(event) => event.stopPropagation()}>
            <div className="trailer-modal-header">
              <h2>{trailerTitle}</h2>
              <button
                className="trailer-modal-close"
                onClick={() => setActiveTrailer(null)}
                aria-label="Закрыть трейлер"
              >
                ×
              </button>
            </div>

            <div className="trailer-player-wrapper">
              <iframe
                className="trailer-player"
                src={`https://www.youtube.com/embed/${activeTrailer}?autoplay=1&rel=0`}
                title={`Трейлер: ${trailerTitle}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
