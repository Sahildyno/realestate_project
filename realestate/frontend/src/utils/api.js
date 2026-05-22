import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');
export const updateProfile = (data) => API.put('/auth/updateprofile', data);

// Properties
export const getProperties = (params) => API.get('/properties', { params });
export const getFeaturedProperties = () => API.get('/properties/featured');
export const getPropertyStats = () => API.get('/properties/stats');
export const getProperty = (id) => API.get(`/properties/${id}`);
export const createProperty = (data) => API.post('/properties', data);
export const updateProperty = (id, data) => API.put(`/properties/${id}`, data);
export const deleteProperty = (id) => API.delete(`/properties/${id}`);
export const saveProperty = (id) => API.put(`/properties/${id}/save`);
export const getMyProperties = () => API.get('/properties/agent/my');

// Users
export const getAgents = () => API.get('/users/agents');
export const getUser = (id) => API.get(`/users/${id}`);

// Inquiries
export const sendInquiry = (data) => API.post('/inquiries', data);
export const getAgentInquiries = () => API.get('/inquiries/agent');

export default API;
