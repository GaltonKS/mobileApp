/**
 * Auth contract. Other features and the root layout use only the exports in
 * `src/features/auth/index.ts`: AuthProvider, useSession, useAuthStatus, useSignIn, useSignOut.
 *
 * WAVE 0 STUB: the session lives in memory and starts signed in as the first
 * sample company's user, so Wave 1 screens can be built in parallel.
 * Task 1.1 replaces the internals (SecureStore, restore on launch, start signed
 * out) and must keep these export names and signatures.
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useState, type PropsWithChildren } from 'react';

import { getApiClient, logEvent } from '@/api';
import type { Session } from '@/types';

export type AuthStatus = 'restoring' | 'signedIn' | 'signedOut';

type AuthContextValue = {
  session: Session | null;
  status: AuthStatus;
  setSession: (session: Session | null) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const STUB_SESSION: Session = {
  token: 'mock-token-tenant_harbor',
  user: { id: 'user_dana', firstName: 'Dana', email: 'dana@harborpine.example' },
  tenantId: 'tenant_harbor',
  expiresAt: '2099-01-01T00:00:00Z',
};

export function AuthProvider({ children, initialSession = STUB_SESSION }: PropsWithChildren<{ initialSession?: Session | null }>) {
  const [session, setSessionState] = useState<Session | null>(() => {
    getApiClient().setSession(initialSession);
    return initialSession;
  });

  const setSession = useCallback((next: Session | null) => {
    getApiClient().setSession(next);
    setSessionState(next);
  }, []);

  useEffect(() => {
    logEvent('app_opened');
  }, []);

  return (
    <AuthContext.Provider value={{ session, status: session ? 'signedIn' : 'signedOut', setSession }}>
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
    onSuccess: (session) => {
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
      setSession(null);
      queryClient.clear();
    }
  }, [queryClient, setSession]);
}
