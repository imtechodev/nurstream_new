import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { moviesAPI } from '../services/api';
import '../styles/Favorites.css';

export function Favorites() {
  const { user, token } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return;

    setLoading(true);
    moviesAPI
      .getFavorites()
      .then((res) => setFavorites(res.data))
      .finally(() => setLoading(false));
  }, [token]);

  if (!user) {
    return (
      <div className="auth-required">
        <h2>Требуется вход</h2>
        <p>Пожалуйста, <a href="/login">войдите</a>, чтобы просмотреть избранное</p>
      </div>
    );
  }

  return (
    <div className="favorites-page">
      <h1>🎬 Мое избранное</h1>
      
      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : favorites.length === 0 ? (
        <div className="empty-state">
          <p>У вас нет избранных фильмов</p>
          <a href="/catalog" className="btn-browse">Обзор каталога</a>
        </div>
      ) : (
        <div className="favorites-list">
          {favorites.map((item) => (
            <div key={item.movie_id} className="favorite-item">
              Movie ID: {item.movie_id}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
