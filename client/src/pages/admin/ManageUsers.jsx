import React, { useEffect, useState } from 'react';
import Navbar from '../../components/layout/Navbar';
import Sidebar from '../../components/layout/Sidebar';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import UploadModal from '../../components/common/UploadModal';
import { getUsers, createUser, updateUser, deleteUser } from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';
import '../../styles/browse.css';

const EMPTY = { name: '', email: '', password: '', role: 'user', is_active: true };

export default function ManageUsers() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => getUsers().then(r => setUsers(r.data.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModal(true); };
  const openEdit = (u) => { setEditing(u); setForm({ name: u.name, email: u.email, password: '', role: u.role, is_active: u.is_active }); setModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editing) {
        const data = { ...form };
        if (!data.password) delete data.password;
        await updateUser(editing.id, data);
        toast.success('User updated');
      } else {
        await createUser(form);
        toast.success('User created');
      }
      setModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleDeactivate = async (id) => {
    if (!confirm('Deactivate this user?')) return;
    try { await deleteUser(id); toast.success('User deactivated'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const ROLE_COLORS = { admin: 'badge-admin', uploader: 'badge-uploader', user: 'badge-user' };

  return (
    <div className="app-layout">
      <Navbar />
      <div className="app-body">
        <Sidebar />
        <main className="main-content">
          <div className="page-header">
            <div className="page-title-group">
              <h1>Manage Users</h1>
              <span className="page-subtitle">{users.length} user{users.length !== 1 ? 's' : ''} in the system</span>
            </div>
            <button className="btn btn-primary" onClick={openCreate}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Add User
            </button>
          </div>

          {loading ? <LoadingSpinner /> : (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <table className="browse-table">
                <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td className="name-cell">{u.name}</td>
                      <td style={{ color: 'var(--gray-500)', fontSize: '0.8rem' }}>{u.email}</td>
                      <td><span className={`badge ${ROLE_COLORS[u.role]}`}>{u.role}</span></td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem', color: u.is_active ? 'var(--success-fg)' : 'var(--gray-400)' }}>
                          <span style={{ width: 6, height: 6, borderRadius: '50%', background: u.is_active ? 'var(--success-fg)' : 'var(--gray-300)', display: 'inline-block' }} />
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button className="btn btn-secondary btn-sm" onClick={() => openEdit(u)}>Edit</button>
                          {u.is_active && <button className="btn btn-ghost btn-sm" style={{ color: 'var(--danger-fg)' }} onClick={() => handleDeactivate(u.id)}>Deactivate</button>}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <UploadModal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Edit User' : 'Add User'}>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label>Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Full name" /></div>
              <div className="form-group"><label>Email</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required placeholder="user@emcure.com" /></div>
              <div className="form-group"><label>Password {editing && <span style={{ color: 'var(--gray-400)', fontWeight: 400, fontSize: '0.75rem' }}>(leave blank to keep)</span>}</label><input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required={!editing} placeholder="••••••••" /></div>
              <div className="form-group"><label>Role</label>
                <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  <option value="user">User (read-only)</option>
                  <option value="uploader">Uploader</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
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
