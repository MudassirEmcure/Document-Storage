import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import '../../styles/sidebar.css';

const Icon = ({ d, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="sidebar-icon">
    <path d={d} />
  </svg>
);

const ICONS = {
  dashboard:   'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10',
  upload:      'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M17 8l-5-5-5 5 M12 3v12',
  docs:        'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6',
  search:      'M11 17.25a6.25 6.25 0 1 1 0-12.5 6.25 6.25 0 0 1 0 12.5z M16 16l4.5 4.5',
  browse:      'M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z',
  users:       'M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75',
  entities:    'M3 21h18 M3 7v1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7H3l2-4h14l2 4',
  locations:   'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z M12 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
  departments: 'M2 20h20 M5 20V8l7-5 7 5v12 M9 20v-5h6v5',
  audit:       'M9 11l3 3L22 4 M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
};

function NavItem({ to, icon, label, exact }) {
  return (
    <li>
      <NavLink to={to} end={exact} className={({ isActive }) => isActive ? 'active' : ''}>
        <Icon d={ICONS[icon]} />
        {label}
      </NavLink>
    </li>
  );
}

export default function Sidebar() {
  const { user } = useAuth();
  if (!user) return null;

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {user.role === 'admin' && (
          <>
            <div className="sidebar-section">
              <div className="sidebar-section-label">Overview</div>
              <ul>
                <NavItem to="/admin" icon="dashboard" label="Dashboard" exact />
              </ul>
            </div>
            <div className="sidebar-section">
              <div className="sidebar-section-label">Documents</div>
              <ul>
                <NavItem to="/uploader/upload"       icon="upload"   label="Upload Document" />
                <NavItem to="/uploader/my-documents" icon="docs"     label="My Documents" />
                <NavItem to="/search"                icon="search"   label="Search" />
                <NavItem to="/browse"                icon="browse"   label="Browse" />
              </ul>
            </div>
            <div className="sidebar-section">
              <div className="sidebar-section-label">Administration</div>
              <ul>
                <NavItem to="/admin/users"       icon="users"       label="Users" />
                <NavItem to="/admin/entities"    icon="entities"    label="Entities" />
                <NavItem to="/admin/locations"   icon="locations"   label="Locations" />
                <NavItem to="/admin/departments" icon="departments" label="Departments" />
                <NavItem to="/admin/audit"       icon="audit"       label="Audit Trail" />
              </ul>
            </div>
          </>
        )}

        {user.role === 'uploader' && (
          <>
            <div className="sidebar-section">
              <div className="sidebar-section-label">Overview</div>
              <ul>
                <NavItem to="/uploader" icon="dashboard" label="Dashboard" exact />
              </ul>
            </div>
            <div className="sidebar-section">
              <div className="sidebar-section-label">Documents</div>
              <ul>
                <NavItem to="/uploader/upload"       icon="upload" label="Upload Document" />
                <NavItem to="/uploader/my-documents" icon="docs"   label="My Documents" />
                <NavItem to="/search"                icon="search" label="Search" />
                <NavItem to="/browse"                icon="browse" label="Browse" />
              </ul>
            </div>
          </>
        )}

        {user.role === 'user' && (
          <div className="sidebar-section">
            <div className="sidebar-section-label">Documents</div>
            <ul>
              <NavItem to="/search" icon="search" label="Search" />
              <NavItem to="/browse" icon="browse" label="Browse" />
            </ul>
          </div>
        )}
      </nav>

      <div className="sidebar-footer">
        IDMS v1.0 · Emcure
      </div>
    </aside>
  );
}
