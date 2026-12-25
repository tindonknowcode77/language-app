import { apiRequest as request, cachedGet, getApiBaseUrl } from './api-http';
import type {
  AuthSession,
  AuthUser,
  CefrLevel,
  GoogleAuthConfig,
  ManagedUser,
  UserRole,
} from './types';

/** Authentication, Google Sign-In, Onboarding, and User Management APIs. */
export const authApi = {
  getGoogleConfig(): Promise<GoogleAuthConfig> {
    return cachedGet<GoogleAuthConfig>('/auth/google/config', 10 * 60 * 1000);
  },

  warmUpBackend(): void {
    if (typeof window === 'undefined') return;
    fetch(`${getApiBaseUrl()}/health`, {
      method: 'GET',
      keepalive: true,
    }).catch(() => {});
  },

  login(email: string, password: string): Promise<AuthSession> {
    return request<AuthSession>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  register(payload: {
    email: string;
    password: string;
    displayName: string;
  }): Promise<AuthSession> {
    return request<AuthSession>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  loginAdmin(email: string, password: string): Promise<AuthSession> {
    return request<AuthSession>('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  registerAdmin(payload: {
    email: string;
    password: string;
    displayName: string;
    adminSetupKey: string;
  }): Promise<AuthSession> {
    return request<AuthSession>('/auth/admin/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  loginWithGoogle(idToken: string, loginAs?: UserRole): Promise<AuthSession> {
    return request<AuthSession>('/auth/google', {
      method: 'POST',
      body: JSON.stringify(loginAs ? { idToken, loginAs } : { idToken }),
    });
  },

  getMe(token: string): Promise<AuthUser> {
    return request<AuthUser>('/auth/me', {}, token);
  },

  completeOnboarding(
    token: string,
    body: {
      targetLanguage: string;
      level: CefrLevel;
      dailyGoalMinutes: number;
    },
  ): Promise<AuthUser> {
    return request<AuthUser>(
      '/users/me/onboarding',
      { method: 'PATCH', body: JSON.stringify(body) },
      token,
    );
  },

  listUsers(token: string): Promise<ManagedUser[]> {
    return request<ManagedUser[]>('/users', {}, token);
  },

  updateUserRole(
    token: string,
    userId: string,
    role: UserRole,
  ): Promise<ManagedUser> {
    return request<ManagedUser>(
      `/users/${userId}/role`,
      {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      },
      token,
    );
  },
};
