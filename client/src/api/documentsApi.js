import axiosInstance from './axiosInstance';

export const uploadDocument = (formData) =>
  axiosInstance.post('/documents', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

export const getDocuments = (params) => axiosInstance.get('/documents', { params });
export const getDocument = (id) => axiosInstance.get(`/documents/${id}`);
export const updateDocument = (id, data) => axiosInstance.put(`/documents/${id}`, data);
export const deleteDocument = (id) => axiosInstance.delete(`/documents/${id}`);
export const downloadDocument = (id) =>
  axiosInstance.get(`/documents/${id}/download`, { responseType: 'blob' });
export const previewDocument = (id) => `/api/documents/${id}/preview`;
export const getMyDocuments = (params) => axiosInstance.get('/documents/my', { params });
