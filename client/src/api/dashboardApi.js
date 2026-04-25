import axiosInstance from './axiosInstance';

export const getDashboardStats = () => axiosInstance.get('/dashboard/stats');
export const getExpiringDocuments = (days) => axiosInstance.get('/dashboard/expiring', { params: { days } });
