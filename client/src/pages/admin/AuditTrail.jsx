import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import { getAuditLogs, getUsers } from '../../api/adminApi';
import '../../styles/browse.css';
import '../../styles/audit.css';

const ACTION_META = {
  UPLOAD:   { bg: 'var(--success-bg)',  color: 'var(--success-fg)', label: 'Upload' },
  VIEW:     { bg: 'var(--info-bg)',     color: 'var(--info-fg)',    label: 'View' },
  DOWNLOAD: { bg: '#ede9fe',            color: '#6d28d9',           label: 'Download' },
  SEARCH:   { bg: 'var(--warning-bg)', color: 'var(--warning-fg)', label: 'Search' },
  DELETE:   { bg: 'var(--danger-bg)',  color: 'var(--danger-fg)',  label: 'Delete' },
};

const ACTIONS = Object.keys(ACTION_META);

export default function AuditTrail() {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [actionCounts, setActionCounts] = useState({});
  const [filters, setFilters] = useState({ action: '', user_id: '', from_date: '', to_date: '', q: '' });

  useEffect(() => {
    getUsers().then(r => setUsers(r.data.data)).catch(() => {});
  }, []);

  const load = useCallback((p = 1) => {
    setLoading(true);
    getAuditLogs({ ...filters, page: p, limit: 50 })
      .then(r => {
        const d = r.data.data;
        setLogs(d.logs);
        setTotal(d.total);
        setTotalPages(d.totalPages);
        setPage(p);
        if (d.actionCounts) setActionCounts(d.actionCounts);
      })
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => { load(1); }, []);

  const f = (k, v) => setFilters(prev => ({ ...prev, [k]: v }));
  const clearFilters = () => setFilters({ action: '', user_id: '', from_date: '', to_date: '', q: '' });

  const inputStyle = {
    padding: '0.5rem 0.75rem',
    border: '1px solid var(--gray-300)',
    borderRadius: 'var(--radius)',
    fontSize: '0.8125rem',
    fontFamily: 'var(--font-sans)',
    color: 'var(--gray-800)',
    background: '#fff',
    outline: 'none',
  };

  return (
    <div className="app-layout">
      <Navbar />
      <div className="app-body">
        <Sidebar />
        <main className="main-content">
          <div className="page-header">
            <div className="page-title-group">
              <h1>Audit Trail</h1>
              <span className="page-subtitle">{total.toLocaleString()} total records</span>
            </div>
          </div>

          {/* Action count chips */}
          <div className="audit-action-summary">
            <button
              className={`audit-action-chip ${!filters.action ? 'active' : ''}`}
              style={!filters.action ? { background: 'var(--brand-50)', color: 'var(--brand-700)', borderColor: 'var(--brand-200)' } : {}}
              onClick={() => f('action', '')}
            >
              All ({total})
            </button>
            {ACTIONS.map(a => (
              <button
                key={a}
                className={`audit-action-chip ${filters.action === a ? 'active' : ''}`}
                style={filters.action === a ? ACTION_META[a] : {}}
                onClick={() => f('action', filters.action === a ? '' : a)}
              >
                {ACTION_META[a].label}
                {actionCounts[a] ? ` (${actionCounts[a]})` : ''}
              </button>
            ))}
          </div>

          {/* Filters */}
          <div className="card audit-filters">
            <div className="audit-filter-row">
              <div style={{ flex: 2, position: 'relative' }}>
                <svg style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)', pointerEvents: 'none' }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                <input
                  style={{ ...inputStyle, width: '100%', paddingLeft: '2.25rem' }}
                  placeholder="Search by document title or ID…"
                  value={filters.q}
                  onChange={e => f('q', e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && load(1)}
                />
              </div>
              <select style={{ ...inputStyle, flex: 1, appearance: 'none' }} value={filters.user_id} onChange={e => f('user_id', e.target.value)}>
                <option value="">All Users</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
              <input type="date" style={inputStyle} value={filters.from_date} onChange={e => f('from_date', e.target.value)} title="From date" />
              <input type="date" style={inputStyle} value={filters.to_date} onChange={e => f('to_date', e.target.value)} title="To date" />
              <button className="btn btn-primary" onClick={() => load(1)}>Apply</button>
              <button className="btn btn-ghost" onClick={() => { clearFilters(); }}>Clear</button>
            </div>
          </div>

          {/* Table */}
          {loading ? <LoadingSpinner /> : logs.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <div className="empty-state-icon">📋</div>
                <div className="empty-state-title">No records found</div>
                <div className="empty-state-desc">Try adjusting your filters.</div>
              </div>
            </div>
          ) : (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <table className="browse-table">
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>User</th>
                    <th>Action</th>
                    <th>Document</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map(log => {
                    const meta = ACTION_META[log.action] || { bg: 'var(--gray-100)', color: 'var(--gray-600)' };
                    return (
                      <tr key={log.id}>
                        <td style={{ whiteSpace: 'nowrap', fontSize: '0.78rem', color: 'var(--gray-500)', fontFamily: 'var(--font-mono)' }}>
                          {new Date(log.created_at).toLocaleString('en-IN', {
                            day: '2-digit', month: 'short', year: 'numeric',
                            hour: '2-digit', minute: '2-digit',
                          })}
                        </td>
                        <td>
                          <div style={{ fontWeight: 500, fontSize: '0.875rem', color: 'var(--gray-800)' }}>{log.user?.name || <span style={{ color: 'var(--gray-400)' }}>—</span>}</div>
                          {log.user?.email && <div style={{ fontSize: '0.72rem', color: 'var(--gray-400)' }}>{log.user.email}</div>}
                        </td>
                        <td>
                          <span className="action-badge" style={{ background: meta.bg, color: meta.color }}>
                            {log.action}
                          </span>
                        </td>
                        <td>
                          {log.document ? (
                            <>
                              <Link to={`/documents/${log.document.id}`} className="doc-link" style={{ fontSize: '0.875rem' }}>
                                {log.document.title}
                              </Link>
                              <div><span className="doc-id">{log.document.document_id}</span></div>
                            </>
                          ) : <span style={{ color: 'var(--gray-400)' }}>—</span>}
                        </td>
                        <td style={{ fontSize: '0.75rem', color: 'var(--gray-500)', maxWidth: '180px' }}>
                          {log.metadata
                            ? <span title={JSON.stringify(log.metadata, null, 2)} style={{ cursor: 'help' }}>
                                {Object.entries(log.metadata).map(([k, v]) => `${k}: ${v}`).join(', ')}
                              </span>
                            : <span style={{ color: 'var(--gray-300)' }}>—</span>}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div style={{ padding: '0.5rem 1.25rem 1rem' }}>
                <Pagination page={page} totalPages={totalPages} onPageChange={load} />
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
