import React, { useEffect, useState } from 'react';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import UploadModal from '../../components/common/UploadModal';
import { adminGetDepartments as getDepartments, createDepartment, updateDepartment, deleteDepartment } from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';
import '../../styles/browse.css';

const EMPTY = { name: '', code: '' };

export default function ManageDepartments() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => getDepartments().then(r => setItems(r.data.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (item) => { setEditing(item); setForm({ name: item.name, code: item.code }); setModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      editing ? await updateDepartment(editing.id, form) : await createDepartment(form);
      toast.success(editing ? 'Department updated' : 'Department created');
      setModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this department?')) return;
    try { await deleteDepartment(id); toast.success('Department deleted'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  return (
    <div className="app-layout">
      <Navbar />
      <div className="app-body">
        <Sidebar />
        <main className="main-content">
          <div className="page-header">
            <div className="page-title-group">
              <h1>Manage Departments</h1>
              <span className="page-subtitle">Functional departments within locations</span>
            </div>
            <button className="btn btn-primary" onClick={openCreate}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Add Department
            </button>
          </div>

          {loading ? <LoadingSpinner /> : (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {items.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">🏗️</div>
                  <div className="empty-state-title">No departments yet</div>
                </div>
              ) : (
                <table className="browse-table">
                  <thead><tr><th>Code</th><th>Name</th><th>Actions</th></tr></thead>
                  <tbody>
                    {items.map(item => (
                      <tr key={item.id}>
                        <td><span className="code-badge">{item.code}</span></td>
                        <td className="name-cell">{item.name}</td>
                        <td>
                          <div className="row-actions">
                            <button className="btn btn-secondary btn-sm" onClick={() => openEdit(item)}>Edit</button>
                            <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger-fg)' }} onClick={() => handleDelete(item.id)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          <UploadModal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Edit Department' : 'Add Department'}>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="e.g. Human Resources" /></div>
              <div className="form-group"><label>Code</label><input value={form.code} onChange={e => setForm({ ...form, code: e.target.value.toUpperCase() })} required placeholder="e.g. HR" maxLength={10} /></div>
              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', paddingTop: '0.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving…' : editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </UploadModal>
        </main>
      </div>
    </div>
  );
}
