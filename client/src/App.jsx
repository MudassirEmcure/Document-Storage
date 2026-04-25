import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/layout/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageEntities from './pages/admin/ManageEntities';
import ManageLocations from './pages/admin/ManageLocations';
import ManageDepartments from './pages/admin/ManageDepartments';
import AuditTrail from './pages/admin/AuditTrail';
import UploaderDashboard from './pages/uploader/UploaderDashboard';
import UploadDocument from './pages/uploader/UploadDocument';
import MyDocuments from './pages/uploader/MyDocuments';
import SearchPage from './pages/user/SearchPage';
import DocumentDetail from './pages/user/DocumentDetail';
import BrowseEntities from './pages/browse/BrowseEntities';
import BrowseLocations from './pages/browse/BrowseLocations';
import BrowseDepartments from './pages/browse/BrowseDepartments';
import BrowseDocuments from './pages/browse/BrowseDocuments';
import { useAuth } from './context/AuthContext';

function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (user.role === 'admin') return <Navigate to="/admin" />;
  if (user.role === 'uploader') return <Navigate to="/uploader" />;
  return <Navigate to="/search" />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<HomeRedirect />} />

      {/* Admin */}
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><ManageUsers /></ProtectedRoute>} />
      <Route path="/admin/entities" element={<ProtectedRoute roles={['admin']}><ManageEntities /></ProtectedRoute>} />
      <Route path="/admin/locations" element={<ProtectedRoute roles={['admin']}><ManageLocations /></ProtectedRoute>} />
      <Route path="/admin/departments" element={<ProtectedRoute roles={['admin']}><ManageDepartments /></ProtectedRoute>} />
      <Route path="/admin/audit" element={<ProtectedRoute roles={['admin']}><AuditTrail /></ProtectedRoute>} />

      {/* Uploader */}
      <Route path="/uploader" element={<ProtectedRoute roles={['uploader', 'admin']}><UploaderDashboard /></ProtectedRoute>} />
      <Route path="/uploader/upload" element={<ProtectedRoute roles={['uploader', 'admin']}><UploadDocument /></ProtectedRoute>} />
      <Route path="/uploader/my-documents" element={<ProtectedRoute roles={['uploader', 'admin']}><MyDocuments /></ProtectedRoute>} />

      {/* Browse */}
      <Route path="/browse" element={<ProtectedRoute><BrowseEntities /></ProtectedRoute>} />
      <Route path="/browse/entities/:entityId/locations" element={<ProtectedRoute><BrowseLocations /></ProtectedRoute>} />
      <Route path="/browse/locations/:locationId/departments" element={<ProtectedRoute><BrowseDepartments /></ProtectedRoute>} />
      <Route path="/browse/departments/:departmentId/documents" element={<ProtectedRoute><BrowseDocuments /></ProtectedRoute>} />

      {/* User */}
      <Route path="/search" element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
      <Route path="/documents/:id" element={<ProtectedRoute><DocumentDetail /></ProtectedRoute>} />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
