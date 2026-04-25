import axiosInstance from './axiosInstance';

export const login = (email, password) => axiosInstance.post('/auth/login', { email, password });
export const logout = (refreshToken) => axiosInstance.post('/auth/logout', { refreshToken });
export const getMe = () => axiosInstance.get('/auth/me');
export const changePassword = (data) => axiosInstance.put('/auth/change-password', data);
