import axiosInstance from './axiosInstance';

// Users
export const getUsers      = ()        => axiosInstance.get('/admin/users');
export const createUser    = (data)    => axiosInstance.post('/admin/users', data);
export const updateUser    = (id, data)=> axiosInstance.put(`/admin/users/${id}`, data);
export const deleteUser    = (id)      => axiosInstance.delete(`/admin/users/${id}`);

// Entities
export const getEntities   = ()        => axiosInstance.get('/browse/entities');
export const createEntity  = (data)    => axiosInstance.post('/admin/entities', data);
export const updateEntity  = (id, data)=> axiosInstance.put(`/admin/entities/${id}`, data);
export const deleteEntity  = (id)      => axiosInstance.delete(`/admin/entities/${id}`);

// Locations (standalone — no entity parent)
export const getLocations   = ()        => axiosInstance.get('/browse/all-locations');
export const createLocation = (data)    => axiosInstance.post('/admin/locations', data);
export const updateLocation = (id, data)=> axiosInstance.put(`/admin/locations/${id}`, data);
export const deleteLocation = (id)      => axiosInstance.delete(`/admin/locations/${id}`);

// Departments (standalone — no location parent)
export const getDepartments   = ()        => axiosInstance.get('/browse/all-departments');
export const createDepartment = (data)    => axiosInstance.post('/admin/departments', data);
export const updateDepartment = (id, data)=> axiosInstance.put(`/admin/departments/${id}`, data);
export const deleteDepartment = (id)      => axiosInstance.delete(`/admin/departments/${id}`);

// Admin-only listing (used by manage pages)
export const adminGetLocations   = ()        => axiosInstance.get('/admin/locations');
export const adminGetDepartments = ()        => axiosInstance.get('/admin/departments');

// Audit
export const getAuditLogs = (params) => axiosInstance.get('/audit', { params });
