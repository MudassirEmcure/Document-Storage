import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import axiosInstance from '../../api/axiosInstance';
import '../../styles/browse.css';

export default function BrowseEntities() {
  const [entities, setEntities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axiosInstance.get('/browse/entities').then(r => setEntities(r.data.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="app-layout">
      <Navbar />
      <div className="app-body">
        <Sidebar />
        <main className="main-content">
          <div className="page-header">
            <div className="page-title-group">
              <h1>Browse</h1>
              <span className="page-subtitle">Navigate through entities, locations, and departments</span>
            </div>
          </div>

          {loading ? <LoadingSpinner /> : entities.length === 0 ? (
            <div className="card"><div className="empty-state"><div className="empty-state-icon">🏢</div><div className="empty-state-title">No entities found</div></div></div>
          ) : (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '0.875rem 1.25rem', borderBottom: '1px solid var(--border)', background: 'var(--gray-50)' }}>
                <span className="card-title">Entities</span>
              </div>
              <table className="browse-table">
                <thead><tr><th>Code</th><th>Name</th><th></th></tr></thead>
                <tbody>
                  {entities.map(e => (
                    <tr key={e.id}>
                      <td><span className="code-badge">{e.code}</span></td>
                      <td className="name-cell">{e.name}</td>
                      <td style={{ textAlign: 'right' }}>
                        <Link to={`/browse/entities/${e.id}/locations`} state={{ entityId: e.id, entityName: e.name }} className="btn btn-secondary btn-sm">
                          Browse →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
