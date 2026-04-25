import axiosInstance from './axiosInstance';

export const searchDocuments = (params) => axiosInstance.get('/search', { params });
