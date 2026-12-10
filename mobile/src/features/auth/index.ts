import { offlineStorage } from '../../core/storage/offline.storage';

export type UserRole = 'user' | 'admin';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: UserRole;
  authProvider?: 'local' | 'google';
  avatarUrl?: string;
  nativeLanguage?: string;
  targetLanguage?: string;
  dailyGoalMinutes?: number;
  xp?: number;
  streakCount?: number;
}

export interface AuthSession {
  accessToken: string;
  user: AuthUser;
}

const SESSION_KEY = 'auth_session';

export function getApiBaseUrl(): string {
  const url = process.env.EXPO_PUBLIC_API_URL;
  if (!url) {
    throw new Error('EXPO_PUBLIC_API_URL is not configured in mobile/.env');
  }
  return url.replace(/\/+$/, '');
}

async function postAuth(
  path: string,
  body: Record<string, unknown>,
): Promise<AuthSession> {
  const response = await fetch(`${getApiBaseUrl()}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const json = (await response.json().catch(() => ({}))) as {
    data?: AuthSession;
    message?: string | string[];
  } & Partial<AuthSession>;

  if (!response.ok) {
    const msg = Array.isArray(json.message)
      ? json.message.join(', ')
      : json.message || 'Authentication failed.';
    throw new Error(msg);
  }

  const session = (json.data ?? json) as AuthSession;
  await offlineStorage.setItem(SESSION_KEY, session);
  return session;
}

export function loginWithEmail(
  email: string,
  password: string,
): Promise<AuthSession> {
  return postAuth('/auth/login', { email, password });
}

export function registerAccount(payload: {
  email: string;
  password: string;
  displayName: string;
}): Promise<AuthSession> {
  return postAuth('/auth/register', payload);
}

export function loginAdminWithEmail(
  email: string,
  password: string,
): Promise<AuthSession> {
  return postAuth('/auth/admin/login', { email, password });
}

export function loginWithGoogle(
  idToken: string,
  loginAs: UserRole = 'user',
): Promise<AuthSession> {
  return postAuth('/auth/google', { idToken, loginAs });
}

export async function loadSavedSession(): Promise<AuthSession | null> {
  return offlineStorage.getItem<AuthSession>(SESSION_KEY);
}

export async function clearSession(): Promise<void> {
  await offlineStorage.removeItem(SESSION_KEY);
}
