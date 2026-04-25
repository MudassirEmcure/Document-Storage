import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import UploadDrawer from '../../components/common/UploadDrawer';
import { getMyDocuments, deleteDocument, downloadDocument } from '../../api/documentsApi';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatFileSize, downloadBlob } from '../../utils/normalizers';
import '../../styles/browse.css';

export default function MyDocuments() {
  const toast = useToast();
  const { user } = useAuth();
  const [docs, setDocs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const load = (p = 1) => {
    setLoading(true);
    getMyDocuments({ page: p, limit: 20 })
      .then((r) => { setDocs(r.data.data.documents); setTotal(r.data.data.total); setTotalPages(r.data.data.totalPages); setPage(p); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this document? This cannot be undone.')) return;
    try { await deleteDocument(id); toast.success('Document deleted'); load(page); }
    catch (err) { toast.error(err.response?.data?.message || 'Delete failed'); }
  };

  const handleDownload = async (doc) => {
    try { const res = await downloadDocument(doc.id); downloadBlob(res.data, doc.file_name); }
    catch { toast.error('Download failed'); }
  };

  return (
    <div className="app-layout">
      <Navbar />
      <div className="app-body">
        <Sidebar />
        <main className="main-content">
          <div className="page-header">
            <div className="page-title-group">
              <h1>My Documents</h1>
              <span className="page-subtitle">{total} document{total !== 1 ? 's' : ''} uploaded by you</span>
            </div>
            <button className="btn btn-primary" onClick={() => setDrawerOpen(true)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Upload
            </button>
          </div>

          {loading ? <LoadingSpinner /> : docs.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <div className="empty-state-icon">📂</div>
                <div className="empty-state-title">No documents yet</div>
                <div className="empty-state-desc">Upload your first document to get started.</div>
                <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => setDrawerOpen(true)}>Upload Document</button>
              </div>
            </div>
          ) : (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <table className="browse-table">
                <thead>
                  <tr><th>Doc ID</th><th>Title</th><th>Entity / Dept</th><th>Size</th><th>Expiry</th><th>Uploaded</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {docs.map((doc) => (
                    <tr key={doc.id}>
                      <td><span className="doc-id">{doc.document_id}</span></td>
                      <td>
                        <Link to={`/documents/${doc.id}`} className="doc-link">{doc.title}</Link>
                        {doc.tags?.length > 0 && <div className="tags">{doc.tags.map(t => <span key={t.id} className="tag">{t.name}</span>)}</div>}
                      </td>
                      <td style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
                        {[doc.entity?.name, doc.department?.name].filter(Boolean).join(' / ') || '—'}
                      </td>
                      <td style={{ color: 'var(--gray-500)', fontSize: '0.8rem' }}>{formatFileSize(doc.file_size)}</td>
                      <td style={{ fontSize: '0.8rem' }}>
                        {doc.expiry_date ? (
                          <span style={{ color: new Date(doc.expiry_date) < new Date() ? 'var(--danger-fg)' : 'var(--gray-600)' }}>
                            {formatDate(doc.expiry_date)}
                          </span>
                        ) : <span style={{ color: 'var(--gray-400)' }}>—</span>}
                      </td>
                      <td style={{ color: 'var(--gray-500)', fontSize: '0.8rem' }}>{formatDate(doc.created_at)}</td>
                      <td>
                        <div className="row-actions">
                          <Link to={`/documents/${doc.id}`} className="btn btn-secondary btn-sm">View</Link>
                          <button className="btn btn-secondary btn-sm" onClick={() => handleDownload(doc)}>Download</button>
                          {(user?.role === 'admin') && (
                            <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger-fg)' }} onClick={() => handleDelete(doc.id)}>Delete</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ padding: '0.5rem 1.25rem 1rem' }}>
                <Pagination page={page} totalPages={totalPages} onPageChange={load} />
              </div>
            </div>
          )}
        </main>
      </div>
      <UploadDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} onSuccess={() => load(1)} />
    </div>
  );
}
