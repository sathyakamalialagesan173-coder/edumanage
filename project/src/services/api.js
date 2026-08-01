import axios from 'axios';

/**
 * Centralized Axios instance.
 *
 * The app is wired to a realistic in-memory mock backend (see ./mockApi.js)
 * so it runs without a real server. To connect a real backend later, set
 * VITE_API_BASE_URL in your .env and the interceptors below will handle
 * auth tokens and error normalization automatically.
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Request interceptor — attach bearer token if present.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('edumanage_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — unwrap data and normalize errors.
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const normalized = {
      message:
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong. Please try again.',
      status: error?.response?.status || 0,
    };
    return Promise.reject(normalized);
  }
);

export default api;
