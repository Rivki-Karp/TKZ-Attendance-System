import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';

const TOKEN_KEY = 'tkz_token';

/**
 * Shared Axios instance used by both the Redux Thunk (login) and RTK Query.
 *
 * Request interceptor  → attaches the JWT from localStorage.
 * Response interceptor → handles 401 (clear session + redirect to /login)
 *                      and surface 5xx errors to the console for observability.
 *
 * Reading the token from localStorage (instead of the Redux store) breaks the
 * potential circular-import cycle:
 *   axiosInstance → store → attendanceApi → axiosBaseQuery → axiosInstance
 */
export const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
});

// ── Request: attach Bearer token ─────────────────────────────────────────────
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: unknown) => Promise.reject(error),
);

// ── Response: handle auth + server errors ─────────────────────────────────────
axiosInstance.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status;

    if (status === 401) {
      // Token expired or invalid — clear local session and force login
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('tkz_user');
      window.location.href = '/login';
    }

    if (status !== undefined && status >= 500) {
      console.error('[TKZ] Server error:', error.response?.data);
    }

    return Promise.reject(error);
  },
);
