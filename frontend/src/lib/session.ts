'use client';

import { useCallback, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import type { UserRole } from '@/types';

/** Shape of the user object the login flow stores in localStorage. */
export interface StoredUser {
  id?: number | string;
  email?: string;
  full_name?: string;
  role?: UserRole;
  [key: string]: unknown;
}

const USER_KEY = 'civicfix_user';
const TOKEN_KEY = 'civicfix_token';

export function readStoredUser(): StoredUser | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
}

export function hasStoredToken(): boolean {
  return typeof window !== 'undefined' && !!window.localStorage.getItem(TOKEN_KEY);
}

export function clearStoredSession(): void {
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}

/**
 * The signed-in user from localStorage, re-read on every route change.
 * `ready` is false until the first client-side read, so callers can avoid
 * flashing signed-out UI during hydration.
 */
export function useStoredUser() {
  const pathname = usePathname();
  const [user, setUser] = useState<StoredUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setUser(hasStoredToken() ? readStoredUser() : null);
    setReady(true);
  }, [pathname]);

  const signOut = useCallback(() => {
    clearStoredSession();
    setUser(null);
  }, []);

  return { user, ready, signOut };
}
