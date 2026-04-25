import React, { useEffect, useState } from 'react';
import { Link, useParams, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import UploadDrawer from '../../components/common/UploadDrawer';
import axiosInstance from '../../api/axiosInstance';
import { downloadDocument } from '../../api/documentsApi';
import { formatDate, formatFileSize, downloadBlob } from '../../utils/normalizers';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import '../../styles/browse.css';

export default function BrowseDocuments() {
  const { departmentId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();

  const [docs, setDocs] = useState([]);
  const [dept, setDept] = useState(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const entityId = state?.entityId;
  const entityName = state?.entityName || 'Entity';
  const locationId = state?.locationId;
  const locationName = state?.locationName || 'Location';

  const load = (p = 1) => {
    setLoading(true);
    Promise.all([
      axiosInstance.get(`/browse/departments/${departmentId}/documents`, { params: { page: p, limit: 20, entity_id: entityId, location_id: locationId } })
        .then(r => { setDocs(r.data.data.documents); setTotal(r.data.data.total); setTotalPages(r.data.data.totalPages); setPage(p); }),
      axiosInstance.get(`/browse/departments/${departmentId}`).then(r => setDept(r.data.data)).catch(() => {}),
    ]).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [departmentId]);

  const handleDownload = async (doc) => {
    try { const res = await downloadDocument(doc.id); downloadBlob(res.data, doc.file_name); }
    catch { toast.error('Download failed'); }
  };

  const canUpload = user && (user.role === 'admin' || user.role === 'uploader');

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
            {locationId ? <Link to={`/browse/locations/${locationId}/departments`} state={{ entityId, entityName }}>{locationName}</Link> : <span>{locationName}</span>}
            <span className="breadcrumb-sep">/</span>
            <span className="breadcrumb-current">{dept?.name || 'Documents'}</span>
          </div>

          <div className="page-header">
            <div className="page-title-group">
              <h1>{dept?.name || 'Documents'}</h1>
              <span className="page-subtitle">{total} document{total !== 1 ? 's' : ''} in this department</span>
            </div>
            <div style={{ display: 'flex', gap: '0.625rem' }}>
              {canUpload && (
                <button className="btn btn-primary" onClick={() => setDrawerOpen(true)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                  Upload
                </button>
              )}
              <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Back</button>
            </div>
          </div>

          {loading ? <LoadingSpinner /> : docs.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <div className="empty-state-icon">📂</div>
                <div className="empty-state-title">No documents yet</div>
                <div className="empty-state-desc">This department has no documents.</div>
                {canUpload && <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => setDrawerOpen(true)}>Upload First Document</button>}
              </div>
            </div>
          ) : (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <table className="browse-table">
                <thead>
                  <tr><th>Doc ID</th><th>Title</th><th>Uploaded By</th><th>Size</th><th>Date</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {docs.map(doc => (
                    <tr key={doc.id}>
                      <td><span className="doc-id">{doc.document_id}</span></td>
                      <td>
                        <Link to={`/documents/${doc.id}`} className="doc-link">{doc.title}</Link>
                        {doc.tags?.length > 0 && <div className="tags">{doc.tags.map(t => <span key={t.id} className="tag">{t.name}</span>)}</div>}
                      </td>
                      <td style={{ color: 'var(--gray-500)', fontSize: '0.8rem' }}>{doc.uploader?.name || '—'}</td>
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
                <Pagination page={page} totalPages={totalPages} onPageChange={load} />
              </div>
            </div>
          )}
        </main>
      </div>

      <UploadDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        prefill={{ entity_id: entityId, location_id: locationId, department_id: departmentId }}
        onSuccess={() => load(1)}
      />
    </div>
  );
}
