import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import '../../styles/navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <div className="navbar-logo">ID</div>
        <div className="navbar-brand-text">
          <Link to="/">IDMS</Link>
          <span className="navbar-subtitle">Emcure Pharmaceuticals</span>
        </div>
      </div>

      {user && (
        <div className="navbar-actions">
          <div className="navbar-user-info">
            <div className="navbar-avatar">{initials}</div>
            <span className="navbar-user-name">{user.name}</span>
            <span className={`role-badge role-badge-${user.role}`}>{user.role}</span>
          </div>
          <button className="btn-logout" onClick={handleLogout}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            Sign out
          </button>
        </div>
      )}
    </nav>
  );
}
