import React, { useEffect, useState } from 'react';
import { uploadDocument } from '../../api/documentsApi';
import { getEntities, getLocations, getDepartments } from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';
import '../../styles/drawer.css';

const EMPTY = { title: '', description: '', entity_id: '', location_id: '', department_id: '', expiry_date: '', tags: '' };

export default function UploadDrawer({ open, onClose, prefill = {}, onSuccess }) {
  const toast = useToast();
  const [entities, setEntities] = useState([]);
  const [locations, setLocations] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      getEntities().then(r => setEntities(r.data.data)),
      getLocations().then(r => setLocations(r.data.data)),
      getDepartments().then(r => setDepartments(r.data.data)),
    ]);
  }, []);

  useEffect(() => {
    if (open) {
      setForm({
        ...EMPTY,
        entity_id:     prefill.entity_id     ? String(prefill.entity_id)     : '',
        location_id:   prefill.location_id   ? String(prefill.location_id)   : '',
        department_id: prefill.department_id ? String(prefill.department_id) : '',
      });
      setFile(null);
    }
  }, [open, prefill.entity_id, prefill.location_id, prefill.department_id]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return toast.error('Please select a file');
    if (!form.entity_id || !form.location_id || !form.department_id)
      return toast.error('Please select entity, location and department');
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) fd.append(k, v); });
      fd.append('file', file);
      const res = await uploadDocument(fd);
      toast.success(`Uploaded: ${res.data.data.document_id}`);
      onClose();
      onSuccess?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally { setLoading(false); }
  };

  const Label = ({ children, required }) => (
    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 500, color: 'var(--gray-700)', marginBottom: '0.375rem' }}>
      {children}{required && <span style={{ color: '#ef4444', marginLeft: '0.2rem' }}>*</span>}
    </label>
  );

  return (
    <>
      <div className={`drawer-backdrop ${open ? 'open' : ''}`} onClick={onClose} />
      <div className={`drawer ${open ? 'open' : ''}`}>

        <div className="drawer-header">
          <h2>Upload Document</h2>
          <button className="drawer-close" onClick={onClose} aria-label="Close">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div className="drawer-body">
          <form onSubmit={handleSubmit} id="drawer-upload-form">

            {/* Classification */}
            <div style={{ background: 'var(--gray-50)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '1rem', marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.75rem' }}>Classification</div>
              <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                <Label required>Entity</Label>
                <select value={form.entity_id} onChange={e => set('entity_id', e.target.value)} required>
                  <option value="">Select entity</option>
                  {entities.map(e => <option key={e.id} value={e.id}>{e.name} ({e.code})</option>)}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                <Label required>Location</Label>
                <select value={form.location_id} onChange={e => set('location_id', e.target.value)} required>
                  <option value="">Select location</option>
                  {locations.map(l => <option key={l.id} value={l.id}>{l.name} ({l.code})</option>)}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <Label required>Department</Label>
                <select value={form.department_id} onChange={e => set('department_id', e.target.value)} required>
                  <option value="">Select department</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name} ({d.code})</option>)}
                </select>
              </div>
            </div>

            {/* Details */}
            <div className="form-group">
              <Label required>Title</Label>
              <input value={form.title} onChange={e => set('title', e.target.value)} required placeholder="Document title" />
            </div>
            <div className="form-group">
              <Label>Description</Label>
              <textarea rows={2} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Optional description" style={{ resize: 'none' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div className="form-group">
                <Label>Expiry Date</Label>
                <input type="date" value={form.expiry_date} onChange={e => set('expiry_date', e.target.value)} />
              </div>
              <div className="form-group">
                <Label>Tags</Label>
                <input value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="invoice, hr…" />
              </div>
            </div>

            {/* File */}
            <div className="form-group">
              <Label required>File</Label>
              <div
                className={`file-drop-zone ${file ? 'has-file' : ''}`}
                onClick={() => document.getElementById('drawer-file-input').click()}
              >
                {file ? (
                  <>
                    <div style={{ fontWeight: 600, marginBottom: '0.2rem' }}>✓ {file.name}</div>
                    <small>{(file.size / 1024).toFixed(1)} KB</small>
                  </>
                ) : (
                  <>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ margin: '0 auto 0.5rem', display: 'block', opacity: 0.4 }}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                    <span>Click to select file</span>
                    <small>PDF, images, Word, Excel — max 20MB</small>
                  </>
                )}
                <input
                  id="drawer-file-input"
                  type="file"
                  style={{ display: 'none' }}
                  onChange={e => setFile(e.target.files[0])}
                  accept=".pdf,.jpg,.jpeg,.png,.gif,.doc,.docx,.xls,.xlsx"
                />
              </div>
            </div>

          </form>
        </div>

        <div className="drawer-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" form="drawer-upload-form" className="btn btn-primary" disabled={loading}>
            {loading ? (
              <><span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.6s linear infinite' }} /> Uploading…</>
            ) : 'Upload Document'}
          </button>
        </div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </>
  );
}
