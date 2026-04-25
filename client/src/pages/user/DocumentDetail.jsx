import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { getDocument, downloadDocument, previewDocument } from '../../api/documentsApi';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatFileSize, downloadBlob } from '../../utils/normalizers';
import '../../styles/document-detail.css';
import '../../styles/drawer.css';

const PREVIEWABLE = ['application/pdf', 'image/jpeg', 'image/png', 'image/gif', 'image/webp'];

export default function DocumentDetail() {
  const { id } = useParams();
  const toast = useToast();
  const navigate = useNavigate();
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    getDocument(id).then(r => setDoc(r.data.data)).finally(() => setLoading(false));
  }, [id]);

  const handleDownload = async () => {
    try { const res = await downloadDocument(id); downloadBlob(res.data, doc.file_name); }
    catch { toast.error('Download failed'); }
  };

  const canPreview = doc && PREVIEWABLE.includes(doc.mime_type);
  const previewUrl = doc ? `${previewDocument(id)}?token=${localStorage.getItem('accessToken')}` : null;

  if (loading) return (
    <div className="app-layout"><Navbar /><div className="app-body"><Sidebar />
      <main className="main-content"><LoadingSpinner /></main>
    </div></div>
  );

  if (!doc) return (
    <div className="app-layout"><Navbar /><div className="app-body"><Sidebar />
      <main className="main-content">
        <div className="card"><div className="empty-state"><div className="empty-state-icon">🔍</div><div className="empty-state-title">Document not found</div><button className="btn btn-secondary" style={{ marginTop: '1rem' }} onClick={() => navigate(-1)}>← Go back</button></div></div>
      </main>
    </div></div>
  );

  return (
    <div className="app-layout">
      <Navbar />
      <div className="app-body">
        <Sidebar />
        <main className="main-content">
          <div className="page-header">
            <div className="page-title-group">
              <h1>{doc.title}</h1>
              <span className="doc-id" style={{ marginTop: '0.25rem', display: 'inline-block' }}>{doc.document_id}</span>
            </div>
            <div style={{ display: 'flex', gap: '0.625rem', flexWrap: 'wrap' }}>
              {canPreview && (
                <button className="btn btn-secondary" onClick={() => setPreviewOpen(true)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  Preview
                </button>
              )}
              <button className="btn btn-primary" onClick={handleDownload}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                Download
              </button>
              <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Back</button>
            </div>
          </div>

          <div className="card detail-meta">
            <div className="meta-grid">
              {[
                { label: 'Entity',      value: doc.entity?.name },
                { label: 'Location',    value: doc.location?.name },
                { label: 'Department',  value: doc.department?.name },
                { label: 'Uploaded By', value: doc.uploader?.name },
                { label: 'Upload Date', value: formatDate(doc.created_at) },
                { label: 'Expiry Date', value: formatDate(doc.expiry_date) },
                { label: 'File Name',   value: doc.file_name },
                { label: 'File Size',   value: formatFileSize(doc.file_size) },
                { label: 'Type',        value: doc.mime_type },
              ].map(({ label, value }) => (
                <div key={label} className="meta-item">
                  <span className="meta-label">{label}</span>
                  <span className="meta-value">{value || '—'}</span>
                </div>
              ))}
              {doc.tags?.length > 0 && (
                <div className="meta-item meta-full">
                  <span className="meta-label">Tags</span>
                  <div className="tags">{doc.tags.map(t => <span key={t.id} className="tag">{t.name}</span>)}</div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Preview modal */}
      {previewOpen && (
        <div className="preview-modal-backdrop" onClick={() => setPreviewOpen(false)}>
          <div className="preview-modal" onClick={e => e.stopPropagation()}>
            <div className="preview-modal-header">
              <h3>{doc.title}</h3>
              <div className="preview-modal-actions">
                <button className="btn btn-secondary btn-sm" onClick={handleDownload}>Download</button>
                <button className="drawer-close" onClick={() => setPreviewOpen(false)}>✕</button>
              </div>
            </div>
            <div className="preview-modal-body">
              {doc.mime_type === 'application/pdf'
                ? <iframe src={previewUrl} title="Preview" />
                : <img src={previewUrl} alt={doc.title} />
              }
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
