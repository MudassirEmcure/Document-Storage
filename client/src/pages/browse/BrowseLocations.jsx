import React, { useEffect, useState } from 'react';
import { Link, useParams, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import axiosInstance from '../../api/axiosInstance';
import '../../styles/browse.css';

export default function BrowseLocations() {
  const { entityId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [locations, setLocations] = useState([]);
  const [entity, setEntity] = useState(null);
  const [loading, setLoading] = useState(true);
  const entityName = state?.entityName;

  useEffect(() => {
    Promise.all([
      axiosInstance.get(`/browse/entities/${entityId}/locations`).then(r => setLocations(r.data.data)),
      axiosInstance.get(`/browse/entities/${entityId}`).then(r => setEntity(r.data.data)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [entityId]);

  const displayName = entity?.name || entityName || 'Entity';

  return (
    <div className="app-layout">
      <Navbar />
      <div className="app-body">
        <Sidebar />
        <main className="main-content">
          <div className="breadcrumb">
            <Link to="/browse">Entities</Link>
            <span className="breadcrumb-sep">/</span>
            <span className="breadcrumb-current">{displayName}</span>
          </div>

          <div className="page-header">
            <div className="page-title-group">
              <h1>{displayName}</h1>
              <span className="page-subtitle">Select a location to browse departments</span>
            </div>
            <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Back</button>
          </div>

          {loading ? <LoadingSpinner /> : locations.length === 0 ? (
            <div className="card"><div className="empty-state"><div className="empty-state-icon">📍</div><div className="empty-state-title">No locations mapped yet</div><div className="empty-state-desc">Upload a document to this entity to create a mapping.</div></div></div>
          ) : (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '0.875rem 1.25rem', borderBottom: '1px solid var(--border)', background: 'var(--gray-50)' }}>
                <span className="card-title">Locations</span>
              </div>
              <table className="browse-table">
                <thead><tr><th>Code</th><th>Name</th><th></th></tr></thead>
                <tbody>
                  {locations.map(l => (
                    <tr key={l.id}>
                      <td><span className="code-badge">{l.code}</span></td>
                      <td className="name-cell">{l.name}</td>
                      <td style={{ textAlign: 'right' }}>
                        <Link to={`/browse/locations/${l.id}/departments`} state={{ entityId, entityName: displayName, locationId: l.id, locationName: l.name }} className="btn btn-secondary btn-sm">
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
