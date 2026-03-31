import { createApi } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn } from '@reduxjs/toolkit/query';
import type { AxiosRequestConfig, AxiosError } from 'axios';
import { axiosInstance } from '../../services/axiosInstance';
import type { AttendanceRecord, ClockActionResult } from '../../models/attendance';

interface HistoryArgs { page: number; pageSize: number; }

const axiosBaseQuery: BaseQueryFn<AxiosRequestConfig, unknown, unknown> =
  async (config) => {
    try {
      const { data } = await axiosInstance(config);
      return { data };
    } catch (err) {
      const axiosErr = err as AxiosError;
      return {
        error: {
          status: axiosErr.response?.status,
          data:   axiosErr.response?.data,
        },
      };
    }
  };

export const attendanceApi = createApi({
  reducerPath: 'attendanceApi',
  baseQuery:   axiosBaseQuery,
  tagTypes:    ['ActiveSession'],
  endpoints:   (build) => ({

    getActiveSession: build.query<AttendanceRecord | null, void>({
      query:        () => ({ url: '/attendance/active', method: 'get' }),
      providesTags: ['ActiveSession'],
    }),

    clockIn: build.mutation<ClockActionResult, void>({
      query:           () => ({ url: '/attendance/clock-in', method: 'post' }),
      invalidatesTags: ['ActiveSession'],
    }),

    clockOut: build.mutation<ClockActionResult, void>({
      query:           () => ({ url: '/attendance/clock-out', method: 'post' }),
      invalidatesTags: ['ActiveSession'],
    }),

    getHistory: build.query<AttendanceRecord[], HistoryArgs>({
      query: ({ page, pageSize }) => ({
        url:    `/attendance/history?page=${page}&pageSize=${pageSize}`,
        method: 'get',
      }),
    }),

  }),
});

export const {
  useGetActiveSessionQuery,
  useClockInMutation,
  useClockOutMutation,
  useGetHistoryQuery,
} = attendanceApi;
