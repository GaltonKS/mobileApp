import * as SecureStore from 'expo-secure-store';

import type { Session } from '@/types';

/** The only place a session is persisted. Tokens go in SecureStore, never AsyncStorage. */
const KEY = 'galtonks.session';

function isSession(value: unknown): value is Session {
  const s = value as Session | null;
  return (
    !!s &&
    typeof s.token === 'string' &&
    typeof s.tenantId === 'string' &&
    typeof s.expiresAt === 'string' &&
    !!s.user &&
    typeof s.user.id === 'string'
  );
}

/** The saved session, or null if there is none, it is unreadable, or it has expired. */
export async function loadSession(): Promise<Session | null> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isSession(parsed) || Date.parse(parsed.expiresAt) <= Date.now()) {
      await clearSession();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function saveSession(session: Session): Promise<void> {
  await SecureStore.setItemAsync(KEY, JSON.stringify(session));
}

export async function clearSession(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(KEY);
  } catch {
    // Nothing more we can do; the in-memory session is cleared regardless.
  }
}
