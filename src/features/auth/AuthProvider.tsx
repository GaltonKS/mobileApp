/**
 * Auth contract. Other features and the root layout use only the exports in
 * `src/features/auth/index.ts`: AuthProvider, useSession, useAuthStatus, useSignIn, useSignOut.
 *
 * The session is kept in memory and persisted only in Expo SecureStore
 * (see sessionStorage.ts). On launch it is restored; with no saved session the
 * app starts signed out.
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useState, type PropsWithChildren } from 'react';

import { getApiClient, logEvent, setUnauthorizedHandler } from '@/api';
import type { Session } from '@/types';

import { clearSession, loadSession, saveSession } from './sessionStorage';

export type AuthStatus = 'restoring' | 'signedIn' | 'signedOut';

type AuthContextValue = {
  session: Session | null;
  status: AuthStatus;
  setSession: (session: Session | null) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type AuthProviderProps = PropsWithChildren<{
  /** For tests: start with this session (or null = signed out) and skip restoring from SecureStore. */
  initialSession?: Session | null;
}>;

export function AuthProvider({ children, initialSession }: AuthProviderProps) {
  const skipRestore = initialSession !== undefined;
  const [session, setSessionState] = useState<Session | null>(() => {
    if (skipRestore) getApiClient().setSession(initialSession);
    return skipRestore ? initialSession : null;
  });
  const [restoring, setRestoring] = useState(!skipRestore);

  useEffect(() => {
    if (skipRestore) return;
    let cancelled = false;
    loadSession().then((saved) => {
      if (cancelled) return;
      getApiClient().setSession(saved);
      setSessionState(saved);
      setRestoring(false);
    });
    return () => {
      cancelled = true;
    };
  }, [skipRestore]);

  const setSession = useCallback((next: Session | null) => {
    getApiClient().setSession(next);
    setSessionState(next);
    setRestoring(false);
  }, []);

  useEffect(() => {
    logEvent('app_opened');
  }, []);

  const queryClient = useQueryClient();
  useEffect(() => {
    setUnauthorizedHandler(() => {
      void clearSession();
      setSession(null);
      queryClient.clear();
    });
    return () => setUnauthorizedHandler(null);
  }, [queryClient, setSession]);

  return (
    <AuthContext.Provider value={{ session, status: restoring ? 'restoring' : session ? 'signedIn' : 'signedOut', setSession }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('Auth hooks must be used inside AuthProvider');
  return ctx;
}

/** The signed-in session, or null when signed out. */
export function useSession(): Session | null {
  return useAuthContext().session;
}

/** 'restoring' while a saved session is being loaded on launch. */
export function useAuthStatus(): AuthStatus {
  return useAuthContext().status;
}

/** Sign in with email and password. Returns a TanStack mutation. */
export function useSignIn() {
  const { setSession } = useAuthContext();
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      getApiClient().signIn(email, password),
    onSuccess: async (session) => {
      await saveSession(session);
      setSession(session);
      logEvent('signed_in');
    },
  });
}

/** Returns a function that signs out and clears all cached data. */
export function useSignOut(): () => Promise<void> {
  const { setSession } = useAuthContext();
  const queryClient = useQueryClient();
  return useCallback(async () => {
    logEvent('signed_out');
    try {
      await getApiClient().signOut();
    } finally {
      await clearSession();
      setSession(null);
      queryClient.clear();
    }
  }, [queryClient, setSession]);
}
