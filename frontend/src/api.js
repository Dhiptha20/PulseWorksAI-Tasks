import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Auth requests — no interceptor, no redirect on failure
export const authApi = axios.create({ baseURL: BASE_URL });

// Authenticated requests — attaches token, redirects on 401
const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pulseworks_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('pulseworks_token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export default api;