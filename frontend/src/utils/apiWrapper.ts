import { axiosInstance } from '../services/axiosInstance';

interface ApiOptions {
  errorTitle?: string;
  signal?: AbortSignal;
}

/**
 * Performs a GET request and returns the response body, or null on failure.
 * The error interceptor already logs the technical details; errorTitle adds context.
 */
export const apiGet = async <T>(url: string, options?: ApiOptions): Promise<T> => {
  try {
    const { data } = await axiosInstance.get<T>(url, { signal: options?.signal });
    return data;
  } catch (err) {
    if (options?.errorTitle) console.error(`[TKZ] ${options.errorTitle}`);
    throw err;
  }
};

/**
 * Performs a POST request and returns `{ data, status }`, or throws on failure.
 */
export const apiPost = async <T>(
  url: string,
  body?: unknown,
  options?: ApiOptions,
): Promise<{ data: T; status: number }> => {
  try {
    const response = await axiosInstance.post<T>(url, body);
    return { data: response.data, status: response.status };
  } catch (err) {
    if (options?.errorTitle) console.error(`[TKZ] ${options.errorTitle}`);
    throw err;
  }
};
