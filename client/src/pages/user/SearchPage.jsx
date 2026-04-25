import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import { searchDocuments } from '../../api/searchApi';
import { getEntities, getLocations, getDepartments } from '../../api/adminApi';
import { downloadDocument } from '../../api/documentsApi';
import { formatDate, formatFileSize, downloadBlob } from '../../utils/normalizers';
import { useToast } from '../../context/ToastContext';
import '../../styles/browse.css';

export default function SearchPage() {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [filters, setFilters] = useState({ entity_id: '', location_id: '', department_id: '', from_date: '', to_date: '' });
  const [entities, setEntities] = useState([]);
  const [locations, setLocations] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [results, setResults] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    Promise.all([
      getEntities().then(r => setEntities(r.data.data)),
      getLocations().then(r => setLocations(r.data.data)),
      getDepartments().then(r => setDepartments(r.data.data)),
    ]);
  }, []);

  const doSearch = (p = 1) => {
    setLoading(true); setSearched(true);
    searchDocuments({ q, ...filters, page: p, limit: 20 })
      .then(r => { setResults(r.data.data.documents); setTotal(r.data.data.total); setTotalPages(r.data.data.totalPages); setPage(p); })
      .finally(() => setLoading(false));
  };

  const handleDownload = async (doc) => {
    try { const res = await downloadDocument(doc.id); downloadBlob(res.data, doc.file_name); }
    catch { toast.error('Download failed'); }
  };

  const f = (k, v) => setFilters(prev => ({ ...prev, [k]: v }));

  const inputStyle = { padding: '0.5rem 0.75rem', border: '1px solid var(--gray-300)', borderRadius: 'var(--radius)', fontSize: '0.8125rem', fontFamily: 'var(--font-sans)', color: 'var(--gray-800)', background: '#fff', outline: 'none', width: '100%' };
  const selectStyle = { ...inputStyle, appearance: 'none', backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%236b7280' d='M6 8L1 3h10z'/%3E%3C/svg%3E\")", backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.75rem center', paddingRight: '2.25rem' };

  return (
    <div className="app-layout">
      <Navbar />
      <div className="app-body">
        <Sidebar />
        <main className="main-content">
          <div className="page-header">
            <div className="page-title-group">
              <h1>Search Documents</h1>
              <span className="page-subtitle">Find documents by title, ID, or filters</span>
            </div>
          </div>

          {/* Search bar */}
          <div className="card">
            <div className="card-body" style={{ paddingBottom: '1rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                  <svg style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                  <input
                    style={{ ...inputStyle, paddingLeft: '2.25rem' }}
                    value={q}
                    onChange={e => setQ(e.target.value)}
                    placeholder="Search by title or document ID…"
                    onKeyDown={e => e.key === 'Enter' && doSearch()}
                  />
                </div>
                <button className="btn btn-primary" onClick={() => doSearch()}>Search</button>
                {searched && <button className="btn btn-ghost" onClick={() => { setQ(''); setFilters({ entity_id: '', location_id: '', department_id: '', from_date: '', to_date: '' }); setSearched(false); setResults([]); }}>Clear</button>}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.625rem' }}>
                <select style={selectStyle} value={filters.entity_id} onChange={e => f('entity_id', e.target.value)}>
                  <option value="">All Entities</option>
                  {entities.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
                <select style={selectStyle} value={filters.location_id} onChange={e => f('location_id', e.target.value)}>
                  <option value="">All Locations</option>
                  {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
                <select style={selectStyle} value={filters.department_id} onChange={e => f('department_id', e.target.value)}>
                  <option value="">All Departments</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <input type="date" style={inputStyle} value={filters.from_date} onChange={e => f('from_date', e.target.value)} title="From date" />
                <input type="date" style={inputStyle} value={filters.to_date} onChange={e => f('to_date', e.target.value)} title="To date" />
              </div>
            </div>
          </div>

          {loading ? <LoadingSpinner /> : searched && (
            <>
              <div style={{ marginBottom: '0.75rem', fontSize: '0.8125rem', color: 'var(--gray-500)' }}>
                {total === 0 ? 'No results found' : `${total} result${total !== 1 ? 's' : ''} found`}
              </div>

              {results.length === 0 ? (
                <div className="card">
                  <div className="empty-state">
                    <div className="empty-state-icon">🔍</div>
                    <div className="empty-state-title">No documents match your search</div>
                    <div className="empty-state-desc">Try different keywords or adjust your filters.</div>
                  </div>
                </div>
              ) : (
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                  <table className="browse-table">
                    <thead>
                      <tr><th>Doc ID</th><th>Title</th><th>Entity / Location / Dept</th><th>Size</th><th>Date</th><th>Actions</th></tr>
                    </thead>
                    <tbody>
                      {results.map(doc => (
                        <tr key={doc.id}>
                          <td><span className="doc-id">{doc.document_id}</span></td>
                          <td>
                            <Link to={`/documents/${doc.id}`} className="doc-link">{doc.title}</Link>
                            {doc.tags?.length > 0 && <div className="tags">{doc.tags.map(t => <span key={t.id} className="tag">{t.name}</span>)}</div>}
                          </td>
                          <td style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                            {[doc.entity?.name, doc.location?.name, doc.department?.name].filter(Boolean).join(' / ') || '—'}
                          </td>
                          <td style={{ color: 'var(--gray-500)', fontSize: '0.8rem' }}>{formatFileSize(doc.file_size)}</td>
                          <td style={{ color: 'var(--gray-500)', fontSize: '0.8rem' }}>{formatDate(doc.created_at)}</td>
                          <td>
                            <div className="row-actions">
                              <Link to={`/documents/${doc.id}`} className="btn btn-secondary btn-sm">View</Link>
                              <button className="btn btn-secondary btn-sm" onClick={() => handleDownload(doc)}>Download</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div style={{ padding: '0.5rem 1.25rem 1rem' }}>
                    <Pagination page={page} totalPages={totalPages} onPageChange={doSearch} />
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
