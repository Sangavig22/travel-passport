import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { AuthUser, LoginResponse } from '../types';
import * as api from '../api/authApi';
import * as session from '../services/sessionService';

type AuthState = {
  isInitializing: boolean;
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AuthUser | null;
  error: string | null;
};

const initialState: AuthState = {
  isInitializing: true,
  isAuthenticated: false,
  isLoading: false,
  user: null,
  error: null,
};

const messageOf = (error: unknown) =>
  error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.';

export const restoreSession = createAsyncThunk<
  AuthUser | null,
  void,
  { rejectValue: string }
>('auth/restore', async (_, { rejectWithValue }) => {
  try {
    const token = await session.getToken();
    if (!token) return null;
    try {
      return await api.getCurrentUser(token);
    } catch {
      await session.clearToken();
      return null;
    }
  } catch {
    return rejectWithValue(
      'Secure sign-in could not be checked. Please sign in again.',
    );
  }
});

export const signIn = createAsyncThunk<
  AuthUser,
  { username: string; password: string },
  { rejectValue: string }
>('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const result: LoginResponse = await api.login(credentials);
    await session.saveToken(result.accessToken);
    return {
      id: result.id,
      username: result.username,
      email: result.email,
      firstName: result.firstName,
      lastName: result.lastName,
      image: result.image,
    };
  } catch (error) {
    return rejectWithValue(messageOf(error));
  }
});

export const signOut = createAsyncThunk<void, void, { rejectValue: string }>(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await session.clearToken();
    } catch {
      return rejectWithValue(
        'Could not clear secure session. Please try again.',
      );
    }
  },
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(restoreSession.fulfilled, (state, action) => {
        state.isInitializing = false;
        state.user = action.payload;
        state.isAuthenticated = !!action.payload;
      })
      .addCase(restoreSession.rejected, (state, action) => {
        state.isInitializing = false;
        state.error = action.payload ?? null;
      })
      .addCase(signIn.pending, state => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(signIn.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? 'Unable to sign in.';
      })
      .addCase(signOut.fulfilled, state => {
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(signOut.rejected, (state, action) => {
        state.error = action.payload ?? 'Unable to sign out.';
      });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
