import {
  loginSchema,
  registerSchema,
} from '../src/features/auth/schemas/authSchemas';
import reducer, {
  restoreSession,
  signOut,
} from '../src/features/auth/state/authSlice';

jest.mock('react-native-keychain', () => ({
  getGenericPassword: jest.fn(),
  setGenericPassword: jest.fn(),
  resetGenericPassword: jest.fn(),
}));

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
});
