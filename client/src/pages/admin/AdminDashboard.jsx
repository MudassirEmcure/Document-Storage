import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import UploadDrawer from '../../components/common/UploadDrawer';
import { getDashboardStats } from '../../api/dashboardApi';
import { formatDate } from '../../utils/normalizers';
import axiosInstance from '../../api/axiosInstance';
import '../../styles/dashboard.css';
import '../../styles/browse.css';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [entities, setEntities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const load = () => {
    Promise.all([
      getDashboardStats().then((r) => setStats(r.data.data)),
      axiosInstance.get('/browse/entities').then((r) => setEntities(r.data.data)),
    ]).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="app-layout">
      <Navbar />
      <div className="app-body">
        <Sidebar />
        <main className="main-content">
          <div className="page-header">
            <div className="page-title-group">
              <h1>Dashboard</h1>
              <span className="page-subtitle">Overview of your document management system</span>
            </div>
            <button className="btn btn-primary" onClick={() => setDrawerOpen(true)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Upload Document
            </button>
          </div>

          {loading ? <LoadingSpinner /> : (
            <>
              {/* Stats */}
              <div className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon stat-icon-blue">📄</div>
                  <div className="stat-info">
                    <div className="stat-value">{stats?.totalDocuments ?? 0}</div>
                    <div className="stat-label">Total Documents</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon stat-icon-green">👥</div>
                  <div className="stat-info">
                    <div className="stat-value">{stats?.totalUsers ?? 0}</div>
                    <div className="stat-label">Active Users</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon stat-icon-purple">🏢</div>
                  <div className="stat-info">
                    <div className="stat-value">{stats?.totalEntities ?? 0}</div>
                    <div className="stat-label">Entities</div>
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon stat-icon-orange">⏰</div>
                  <div className="stat-info">
                    <div className="stat-value">{stats?.expiringCount ?? 0}</div>
                    <div className="stat-label">Expiring (30d)</div>
                  </div>
                </div>
              </div>

              {/* Entities */}
              <div className="card">
                <div className="card-header">
                  <span className="card-title">Entities</span>
                  <Link to="/admin/entities" className="btn btn-ghost btn-sm">Manage →</Link>
                </div>
                {entities.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">🏢</div>
                    <div className="empty-state-title">No entities yet</div>
                    <div className="empty-state-desc">
                      <Link to="/admin/entities" className="btn btn-primary btn-sm" style={{ marginTop: '0.75rem' }}>Add Entity</Link>
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: '1.25rem' }}>
                    <div className="entity-grid">
                      {entities.map((e) => (
                        <Link key={e.id} to={`/browse/entities/${e.id}/locations`} state={{ entityId: e.id, entityName: e.name }} className="entity-card">
                          <div className="entity-card-icon">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2"><path d="M3 21h18 M3 7v1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7m0 1a3 3 0 0 0 6 0V7H3l2-4h14l2 4"/></svg>
                          </div>
                          <div className="entity-code">{e.code}</div>
                          <div className="entity-name">{e.name}</div>
                          <div className="entity-arrow">Browse →</div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Recent uploads */}
              <div className="card">
                <div className="card-header">
                  <span className="card-title">Recent Uploads</span>
                </div>
                {!stats?.recentUploads?.length ? (
                  <div className="empty-state">
                    <div className="empty-state-icon">📂</div>
                    <div className="empty-state-title">No uploads yet</div>
                  </div>
                ) : (
                  <div className="table-wrapper">
                    <table className="browse-table">
                      <thead>
                        <tr><th>Doc ID</th><th>Title</th><th>Entity</th><th>Uploaded By</th><th>Date</th></tr>
                      </thead>
                      <tbody>
                        {stats.recentUploads.map((d) => (
                          <tr key={d.id}>
                            <td><span className="doc-id">{d.document_id}</span></td>
                            <td><Link to={`/documents/${d.id}`} className="doc-link">{d.title}</Link></td>
                            <td>{d.entity?.name || '—'}</td>
                            <td>{d.uploader?.name || '—'}</td>
                            <td style={{ color: 'var(--gray-500)', fontSize: '0.8rem' }}>{formatDate(d.created_at)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
      <UploadDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} onSuccess={load} />
    </div>
  );
}
