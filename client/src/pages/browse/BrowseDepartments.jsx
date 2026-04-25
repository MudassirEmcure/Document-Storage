import React, { useEffect, useState } from 'react';
import { Link, useParams, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import axiosInstance from '../../api/axiosInstance';
import '../../styles/browse.css';

export default function BrowseDepartments() {
  const { locationId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const [departments, setDepartments] = useState([]);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  const entityId = state?.entityId;
  const entityName = state?.entityName || 'Entity';
  const locationName = state?.locationName;

  useEffect(() => {
    Promise.all([
      axiosInstance.get(`/browse/locations/${locationId}/departments`, { params: entityId ? { entity_id: entityId } : {} }).then(r => setDepartments(r.data.data)),
      axiosInstance.get(`/browse/locations/${locationId}`).then(r => setLocation(r.data.data)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [locationId]);

  const displayLocation = location?.name || locationName || 'Location';

  return (
    <div className="app-layout">
      <Navbar />
      <div className="app-body">
        <Sidebar />
        <main className="main-content">
          <div className="breadcrumb">
            <Link to="/browse">Entities</Link>
            <span className="breadcrumb-sep">/</span>
            {entityId ? <Link to={`/browse/entities/${entityId}/locations`} state={{ entityId, entityName }}>{entityName}</Link> : <span>{entityName}</span>}
            <span className="breadcrumb-sep">/</span>
            <span className="breadcrumb-current">{displayLocation}</span>
          </div>

          <div className="page-header">
            <div className="page-title-group">
              <h1>{displayLocation}</h1>
              <span className="page-subtitle">Select a department to view documents</span>
            </div>
            <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Back</button>
          </div>

          {loading ? <LoadingSpinner /> : departments.length === 0 ? (
            <div className="card"><div className="empty-state"><div className="empty-state-icon">🏗️</div><div className="empty-state-title">No departments mapped yet</div><div className="empty-state-desc">Upload a document to this location to create a mapping.</div></div></div>
          ) : (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '0.875rem 1.25rem', borderBottom: '1px solid var(--border)', background: 'var(--gray-50)' }}>
                <span className="card-title">Departments</span>
              </div>
              <table className="browse-table">
                <thead><tr><th>Code</th><th>Name</th><th></th></tr></thead>
                <tbody>
                  {departments.map(d => (
                    <tr key={d.id}>
                      <td><span className="code-badge">{d.code}</span></td>
                      <td className="name-cell">{d.name}</td>
                      <td style={{ textAlign: 'right' }}>
                        <Link to={`/browse/departments/${d.id}/documents`} state={{ entityId, entityName, locationId, locationName: displayLocation }} className="btn btn-secondary btn-sm">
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
