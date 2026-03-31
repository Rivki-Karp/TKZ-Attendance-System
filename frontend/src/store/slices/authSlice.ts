import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthUser, LoginRequest, LoginResponse } from '../../models/user';
import { parseRoleFromToken } from '../../models/user';
import { axiosInstance } from '../../services/axiosInstance';

// ─── Storage keys ─────────────────────────────────────────────────────────────
const TOKEN_KEY = 'tkz_token';
const USER_KEY  = 'tkz_user';

// ─── State ────────────────────────────────────────────────────────────────────
interface AuthState {
  user:      AuthUser | null;
  token:     string | null;
  isLoading: boolean;
  error:     string | null;
}

const initialState: AuthState = {
  user:      JSON.parse(localStorage.getItem(USER_KEY) ?? 'null') as AuthUser | null,
  token:     localStorage.getItem(TOKEN_KEY),
  isLoading: false,
  error:     null,
};

// ─── Async thunk ─────────────────────────────────────────────────────────────
export const login = createAsyncThunk<LoginResponse, LoginRequest, { rejectValue: string }>(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const { data } = await axiosInstance.post<LoginResponse>('/auth/login', credentials);
      return data;
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message
        ?? 'Login failed. Please check your credentials.';
      return rejectWithValue(message);
    }
  },
);

// ─── Slice ────────────────────────────────────────────────────────────────────
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user  = null;
      state.token = null;
      state.error = null;
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.isLoading = true;
        state.error     = null;
      })
      .addCase(login.fulfilled, (state, { payload }: PayloadAction<LoginResponse>) => {
        const { token, userId, username, fullName } = payload;
        const user: AuthUser = { userId, username, fullName, role: parseRoleFromToken(token) };
        state.user      = user;
        state.token     = token;
        state.isLoading = false;
        localStorage.setItem(TOKEN_KEY, token);
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      })
      .addCase(login.rejected, (state, action) => {
        state.isLoading = false;
        state.error     = action.payload ?? 'An unexpected error occurred.';
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
