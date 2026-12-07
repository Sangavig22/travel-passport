import type {
  AuthUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
} from '../types';

const baseUrl = 'https://dummyjson.com';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
  } catch {
    throw new Error(
      'Unable to connect. Check your internet connection and try again.',
    );
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    throw new Error(
      'The server returned an unexpected response. Please try again.',
    );
  }
  if (!response.ok) {
    const message =
      typeof body === 'object' &&
      body !== null &&
      'message' in body &&
      typeof body.message === 'string'
        ? body.message
        : 'Something went wrong. Please try again.';
    throw new Error(
      response.status === 400 || response.status === 401
        ? 'Check your username and password.'
        : message,
    );
  }
  return body as T;
}

function isUser(value: unknown): value is AuthUser {
  if (typeof value !== 'object' || value === null) return false;
  const user = value as Partial<AuthUser>;
  return (
    typeof user.id === 'number' &&
    typeof user.username === 'string' &&
    typeof user.email === 'string' &&
    typeof user.firstName === 'string' &&
    typeof user.lastName === 'string'
  );
}

export async function login(requestBody: LoginRequest): Promise<LoginResponse> {
  const result = await request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(requestBody),
  });
  if (
    !isUser(result) ||
    typeof result.accessToken !== 'string' ||
    !result.accessToken
  ) {
    throw new Error('The server response was incomplete. Please try again.');
  }
  return result;
}

export async function register(requestBody: RegisterRequest): Promise<void> {
  const result = await request<unknown>('/users/add', {
    method: 'POST',
    body: JSON.stringify(requestBody),
  });
  if (typeof result !== 'object' || result === null || !('id' in result)) {
    throw new Error('The server response was incomplete. Please try again.');
  }
}

export async function getCurrentUser(token: string): Promise<AuthUser> {
  const result = await request<unknown>('/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!isUser(result)) throw new Error('The server response was incomplete.');
  return result;
}
