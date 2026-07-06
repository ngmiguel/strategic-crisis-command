'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';

import { useAuthStore } from '@/stores/auth-store';

interface UseAuthGuardOptions {
  redirectTo?: string;
}

export function useAuthGuard(options: UseAuthGuardOptions = {}) {
  const redirectTo = options.redirectTo ?? '/login';
  const router = useRouter();
  const pathname = usePathname();
  const { tokens, hydrated, hydrate } = useAuthStore();

  React.useEffect(() => {
    if (!hydrated) {
      hydrate();
    }
  }, [hydrate, hydrated]);

  React.useEffect(() => {
    if (!hydrated) {
      return;
    }

    if (!tokens?.accessToken && pathname !== redirectTo) {
      router.replace(redirectTo);
    }
  }, [hydrated, pathname, redirectTo, router, tokens?.accessToken]);

  return {
    isLoading: !hydrated,
    isAuthenticated: Boolean(tokens?.accessToken),
  };
}
