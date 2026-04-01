import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useSearch } from '../hooks/useMovies';
import './Navbar.css';

export function Navbar() {
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <nav className="navbar">
      <div className="nav-inner">
        <a href="/" className="logo">NUR<span>STREAM</span></a>
        
        <div className="nav-links">
          <a href="/">Главная</a>
          <a href="/catalog">Каталог</a>
          <a href="/booking">Бронирование</a>
        </div>

        <div className="nav-search">
          <input
            type="text"
            placeholder="Поиск фильмов..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <span>🔍</span>
        </div>

        <div className="nav-actions">
          {user ? (
            <>
              <div className="profile-menu">
                <button onClick={() => setProfileOpen(!profileOpen)}>
                  <img src={`https://ui-avatars.com/api/?name=${user.username}`} alt="avatar" />
                </button>
                {profileOpen && (
                  <div className="dropdown">
                    <a href="/profile">Профиль</a>
                    <a href="/favorites">Избранное</a>
                    <button onClick={() => { logout(); setProfileOpen(false); }}>Выход</button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <a href="/login" className="btn-login">Войти</a>
              <a href="/register" className="btn-signup">Регистрация</a>
            </>
          )}
          <button className="burger" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-menu">
          <a href="/">Главная</a>
          <a href="/catalog">Каталог</a>
          <a href="/booking">Бронирование</a>
        </div>
      )}
    </nav>
  );
}
