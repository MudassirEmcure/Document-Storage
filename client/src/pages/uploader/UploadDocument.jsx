import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import { uploadDocument } from '../../api/documentsApi';
import { getEntities, getLocations, getDepartments } from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';
import '../../styles/upload.css';
import '../../styles/drawer.css';

export default function UploadDocument() {
  const toast = useToast();
  const navigate = useNavigate();
  const { state } = useLocation();
  const prefill = state?.prefill || {};

  const [entities, setEntities] = useState([]);
  const [locations, setLocations] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState({
    title: '', description: '',
    entity_id: prefill.entity_id ? String(prefill.entity_id) : '',
    location_id: prefill.location_id ? String(prefill.location_id) : '',
    department_id: prefill.department_id ? String(prefill.department_id) : '',
    expiry_date: '', tags: '',
  });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      getEntities().then((r) => setEntities(r.data.data)),
      getLocations().then((r) => setLocations(r.data.data)),
      getDepartments().then((r) => setDepartments(r.data.data)),
    ]);
  }, []);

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
      navigate(prefill.department_id ? -1 : '/uploader/my-documents');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="app-layout">
      <Navbar />
      <div className="app-body">
        <Sidebar />
        <main className="main-content">
          <div className="page-header">
            <div className="page-title-group">
              <h1>Upload Document</h1>
              <span className="page-subtitle">Add a new document to the system</span>
            </div>
          </div>

          <div className="card upload-form" style={{ maxWidth: 680 }}>
            <div className="card-header"><span className="card-title">Document Details</span></div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '0.25rem' }}>
                  <div className="form-group">
                    <label>Entity <span style={{ color: '#ef4444' }}>*</span></label>
                    <select value={form.entity_id} onChange={e => set('entity_id', e.target.value)} required>
                      <option value="">Select entity</option>
                      {entities.map(e => <option key={e.id} value={e.id}>{e.name} ({e.code})</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Location <span style={{ color: '#ef4444' }}>*</span></label>
                    <select value={form.location_id} onChange={e => set('location_id', e.target.value)} required>
                      <option value="">Select location</option>
                      {locations.map(l => <option key={l.id} value={l.id}>{l.name} ({l.code})</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Department <span style={{ color: '#ef4444' }}>*</span></label>
                    <select value={form.department_id} onChange={e => set('department_id', e.target.value)} required>
                      <option value="">Select department</option>
                      {departments.map(d => <option key={d.id} value={d.id}>{d.name} ({d.code})</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Title <span style={{ color: '#ef4444' }}>*</span></label>
                  <input value={form.title} onChange={e => set('title', e.target.value)} required placeholder="Document title" />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea rows={3} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Optional description" />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label>Expiry Date</label>
                    <input type="date" value={form.expiry_date} onChange={e => set('expiry_date', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Tags <span style={{ color: 'var(--gray-400)', fontWeight: 400, fontSize: '0.75rem' }}>(comma separated)</span></label>
                    <input value={form.tags} onChange={e => set('tags', e.target.value)} placeholder="e.g. invoice, hr, 2024" />
                  </div>
                </div>

                <div className="form-group">
                  <label>File <span style={{ color: '#ef4444' }}>*</span></label>
                  <div className={`file-drop-zone ${file ? 'has-file' : ''}`} onClick={() => document.getElementById('file-input-page').click()}>
                    {file
                      ? <><strong>✓ {file.name}</strong><small>{(file.size / 1024).toFixed(1)} KB</small></>
                      : <><span>Click to select file</span><small>PDF, images, Word, Excel — max 20MB</small></>
                    }
                    <input id="file-input-page" type="file" style={{ display: 'none' }}
                      onChange={e => set('file', null) || setFile(e.target.files[0])}
                      accept=".pdf,.jpg,.jpeg,.png,.gif,.doc,.docx,.xls,.xlsx" />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', paddingTop: '0.5rem' }}>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Uploading…' : 'Upload Document'}
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
