import type { AdminAttendanceQuery, AdminAttendanceRecord, AttendanceRecord, ClockActionResult } from '../models/attendance';
import type { CreateUserRequest } from '../models/user';
import { apiGet, apiPost } from '../utils/apiWrapper';
import { axiosInstance } from './axiosInstance';

/** Returns "YYYY-MM-DDT23:59:59+HH:MM" anchored to Europe/Zurich (DST-aware). */
function zurichEndOfDay(dateStr: string): string {
  const ref = new Date(`${dateStr}T12:00:00Z`);
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Europe/Zurich',
    timeZoneName: 'shortOffset',
  }).formatToParts(ref);
  const tzName = parts.find((p) => p.type === 'timeZoneName')?.value ?? '';
  const match  = tzName.match(/GMT([+-]\d{1,2})(?::(\d{2}))?/);
  const sign   = match && parseInt(match[1]) >= 0 ? '+' : '-';
  const h      = match ? String(Math.abs(parseInt(match[1]))).padStart(2, '0') : '01';
  const m      = match?.[2] ?? '00';
  return `${dateStr}T23:59:59${sign}${h}:${m}`;
}

/**
 * Fetches the current UTC time from the server (which in turn calls the external
 * time API). Returns an ISO-8601 UTC string, e.g. "2026-03-31T14:05:00Z".
 * Used to seed the live Zurich clock on the dashboard — the offset between
 * server time and Date.now() is stored and applied locally each tick.
 */
export const getServerTime = async (): Promise<string> => {
  const data = await apiGet<{ utcDateTime: string }>('/time/current', {
    errorTitle: 'Error fetching server time',
  });
  return data.utcDateTime;
};

/** Clears the httpOnly session cookie server-side. Errors are ignored — local state is cleared regardless. */
export const logoutSession = (): Promise<void> =>
  axiosInstance.post('/auth/logout').then(() => undefined).catch(() => undefined);

export const getActiveSession = async (): Promise<AttendanceRecord | null> => {
  return apiGet<AttendanceRecord | null>('/attendance/active', {
    errorTitle: 'Error fetching active session',
  });
};

export const getHistory = async (page: number, pageSize: number, signal?: AbortSignal): Promise<AttendanceRecord[]> => {
  return apiGet<AttendanceRecord[]>(`/attendance/history?page=${page}&pageSize=${pageSize}`, {
    errorTitle: 'Error fetching attendance history',
    signal,
  });
};

export const clockIn = async (): Promise<ClockActionResult> => {
  const result = await apiPost<ClockActionResult>('/attendance/clock-in', null, {
    errorTitle: 'Error clocking in',
  });
  return result.data;
};

export const clockOut = async (): Promise<ClockActionResult> => {
  const result = await apiPost<ClockActionResult>('/attendance/clock-out', null, {
    errorTitle: 'Error clocking out',
  });
  return result.data;
};

export const getAdminAttendance = async (query: AdminAttendanceQuery, signal?: AbortSignal): Promise<AdminAttendanceRecord[]> => {
  const params = new URLSearchParams({
    page:     String(query.page),
    pageSize: String(query.pageSize),
  });
  if (query.employeeId !== undefined) params.set('userId',    String(query.employeeId));
  if (query.fromDate) params.set('from', query.fromDate);
  if (query.toDate)   params.set('to',   zurichEndOfDay(query.toDate));

  return apiGet<AdminAttendanceRecord[]>(`/admin/attendance?${params}`, {
    errorTitle: 'Error fetching admin attendance',
    signal,
  });
};

export const createUser = async (payload: CreateUserRequest): Promise<void> => {
  await apiPost('/admin/users', payload, { errorTitle: 'Error creating user' });
};
