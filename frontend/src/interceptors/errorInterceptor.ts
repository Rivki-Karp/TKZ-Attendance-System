import type { AxiosError, AxiosInstance } from 'axios';

/**
 * General error handling for all responses:
 *   - No response  : network / timeout error
 *   - 401          : clear session + redirect to /login
 *   - 403          : forbidden (logged)
 *   - 404          : not found (logged)
 *   - 422          : validation error (logged)
 *   - 4xx          : other client errors (logged)
 *   - 5xx          : server errors (logged)
 */
export function registerErrorInterceptor(instance: AxiosInstance): void {
  instance.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
      if (!error.response) {
        // Network error or request was cancelled before a response arrived
        console.error('[TKZ] Network error – no response received:', error.message);
        return Promise.reject(new Error('שגיאת רשת. בדוק את החיבור לאינטרנט.'));
      }

      const { status, data } = error.response;

      if (status === 401) {
        // Token expired or invalid — signal the app to clear session and navigate
        window.dispatchEvent(new CustomEvent('tkz:unauthorized'));
      } else if (status === 403) {
        console.warn('[TKZ] Forbidden (403):', data);
      } else if (status === 404) {
        console.warn('[TKZ] Resource not found (404):', error.config?.url);
      } else if (status === 422) {
        console.warn('[TKZ] Validation error (422):', data);
      } else if (status >= 400 && status < 500) {
        console.warn(`[TKZ] Client error (${status}):`, data);
      } else if (status >= 500) {
        console.error(`[TKZ] Server error (${status}):`, data);
      }

      return Promise.reject(error);
    },
  );
}
