import type { AuthTokens, User } from '@/types/api';

import { apiClient, setAuthTokens } from './client';

export interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: 'ADMIN' | 'COMMANDER' | 'OPERATOR' | 'OBSERVER';
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RefreshPayload {
  refreshToken: string;
}

export const authApi = {
  async register(payload: RegisterPayload): Promise<AuthTokens> {
    const tokens = await apiClient.post<AuthTokens>('/auth/register', payload, { auth: false });
    setAuthTokens(tokens);
    return tokens;
  },

  async login(payload: LoginPayload): Promise<AuthTokens> {
    const tokens = await apiClient.post<AuthTokens>('/auth/login', payload, { auth: false });
    setAuthTokens(tokens);
    return tokens;
  },

  async refresh(payload: RefreshPayload): Promise<AuthTokens> {
    const tokens = await apiClient.post<AuthTokens>('/auth/refresh', payload, {
      auth: false,
      retryOnUnauthorized: false,
    });
    setAuthTokens(tokens);
    return tokens;
  },

  profile(): Promise<User> {
    return apiClient.get<User>('/auth/profile');
  },
};
