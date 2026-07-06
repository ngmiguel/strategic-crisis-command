import { create } from 'zustand';

import { clearAuthTokens, getAuthTokens, setAuthTokens } from '@/lib/api/client';
import type { AuthTokens, User } from '@/types/api';

interface AuthState {
  tokens: AuthTokens | null;
  user: User | null;
  hydrated: boolean;
  setSession: (tokens: AuthTokens) => void;
  clearSession: () => void;
  hydrate: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  tokens: null,
  user: null,
  hydrated: false,
  setSession: (tokens) => {
    setAuthTokens(tokens);
    set({ tokens, user: tokens.user, hydrated: true });
  },
  clearSession: () => {
    clearAuthTokens();
    set({ tokens: null, user: null, hydrated: true });
  },
  hydrate: () => {
    const tokens = getAuthTokens();
    set({ tokens, user: tokens?.user ?? null, hydrated: true });
  },
}));
