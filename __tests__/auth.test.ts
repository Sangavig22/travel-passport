import {
  loginSchema,
  registerSchema,
} from '../src/features/auth/schemas/authSchemas';
import { configureStore } from '@reduxjs/toolkit';
import * as Keychain from 'react-native-keychain';
import * as authApi from '../src/features/auth/api/authApi';
import reducer, {
  restoreSession,
  signIn,
  signOut,
} from '../src/features/auth/state/authSlice';

jest.mock('../src/features/auth/api/authApi', () => ({
  login: jest.fn(),
  getCurrentUser: jest.fn(),
}));

jest.mock('react-native-keychain', () => ({
  getGenericPassword: jest.fn(),
  setGenericPassword: jest.fn(),
  resetGenericPassword: jest.fn(),
}));

beforeEach(() => jest.clearAllMocks());

describe('authentication validation', () => {
  test('login requires a username and password', () => {
    expect(loginSchema.safeParse({ username: '', password: '' }).success).toBe(
      false,
    );
    expect(
      loginSchema.safeParse({ username: 'emilys', password: 'secret' }).success,
    ).toBe(true);
  });

  test('registration rejects passwords that do not match', () => {
    const result = registerSchema.safeParse({
      fullName: 'Alex Morgan',
      email: 'alex@example.com',
      username: 'alexm',
      password: 'password1',
      confirmPassword: 'password2',
    });
    expect(result.success).toBe(false);
    if (!result.success)
      expect(
        result.error.issues.some(issue => issue.path[0] === 'confirmPassword'),
      ).toBe(true);
  });

  test('restoring without a valid user leaves the auth state signed out', () => {
    const state = reducer(
      undefined,
      restoreSession.fulfilled(null, 'request-id', undefined),
    );
    expect(state.isInitializing).toBe(false);
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
  });

  test('logout clears the user and authenticated state', () => {
    const signedIn = {
      isInitializing: false,
      isAuthenticated: true,
      isLoading: false,
      user: {
        id: 1,
        username: 'alex',
        email: 'a@example.com',
        firstName: 'Alex',
        lastName: 'Morgan',
      },
      error: null,
    };
    const state = reducer(
      signedIn,
      signOut.fulfilled(undefined, 'request-id', undefined),
    );
    expect(state.isAuthenticated).toBe(false);
    expect(state.user).toBeNull();
  });

  test('sign in saves the access token securely and populates the user state', async () => {
    jest.mocked(authApi.login).mockResolvedValue({
      id: 1,
      username: 'emilys',
      email: 'emily@example.com',
      firstName: 'Emily',
      lastName: 'Johnson',
      accessToken: 'access-token',
    });
    const store = configureStore({ reducer: { auth: reducer } });

    const result = await store.dispatch(
      signIn({ username: 'emilys', password: 'password' }),
    );

    expect(signIn.fulfilled.match(result)).toBe(true);
    expect(Keychain.setGenericPassword).toHaveBeenCalledWith(
      'session',
      'access-token',
      { service: 'travel-passport.session' },
    );
    expect(store.getState().auth).toMatchObject({
      isAuthenticated: true,
      user: { username: 'emilys', firstName: 'Emily' },
    });
  });

  test('session restoration reads the token from Keychain and loads the profile', async () => {
    jest.mocked(Keychain.getGenericPassword).mockResolvedValue({
      username: 'session',
      password: 'access-token',
      service: 'travel-passport.session',
    } as never);
    jest.mocked(authApi.getCurrentUser).mockResolvedValue({
      id: 1,
      username: 'emilys',
      email: 'emily@example.com',
      firstName: 'Emily',
      lastName: 'Johnson',
    });
    const store = configureStore({ reducer: { auth: reducer } });

    await store.dispatch(restoreSession());

    expect(authApi.getCurrentUser).toHaveBeenCalledWith('access-token');
    expect(store.getState().auth).toMatchObject({
      isInitializing: false,
      isAuthenticated: true,
      user: { firstName: 'Emily' },
    });
  });

  test('secure storage failure is returned as a sign-out error', async () => {
    jest
      .mocked(Keychain.resetGenericPassword)
      .mockRejectedValue(new Error('Keychain unavailable'));
    const store = configureStore({ reducer: { auth: reducer } });

    const result = await store.dispatch(signOut());

    expect(signOut.rejected.match(result)).toBe(true);
    expect(store.getState().auth.error).toBe(
      'Could not clear secure session. Please try again.',
    );
  });
});
