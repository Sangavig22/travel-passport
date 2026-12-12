import {
  clearSessionToken,
  getSessionToken,
  saveSessionToken,
} from '../../../storage/sessionStorage';

export async function saveToken(token: string): Promise<void> {
  await saveSessionToken(token);
}

export async function getToken(): Promise<string | null> {
  return getSessionToken();
}

export async function clearToken(): Promise<void> {
  await clearSessionToken();
}
