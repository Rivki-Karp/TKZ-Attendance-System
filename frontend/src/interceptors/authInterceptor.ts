import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { TOKEN_KEY } from '../constants/storageKeys';

/**
 * Attaches a Bearer token to every outgoing request — but only when the user
 * is logged in (i.e. a token exists in localStorage).
 *
 * Public / unauthenticated endpoints (e.g. /auth/login) are sent as-is because
 * at that point there is no token yet.
 */
export function registerAuthInterceptor(instance: AxiosInstance): void {
  instance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    },
    (error: unknown) => Promise.reject(error),
  );
}
