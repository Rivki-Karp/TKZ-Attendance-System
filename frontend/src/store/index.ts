import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import { attendanceApi } from './api/attendanceApi';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [attendanceApi.reducerPath]: attendanceApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(attendanceApi.middleware),
});

export type RootState  = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
