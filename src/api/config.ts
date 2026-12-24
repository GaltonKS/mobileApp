import Constants from 'expo-constants';

/**
 * Where the app talks to forecast-engine.
 * Base URL: Expo extra.apiUrl, then EXPO_PUBLIC_API_URL.
 * EXPO_PUBLIC_USE_MOCK=1 keeps the sample-data mock, even if a URL is set.
 */
export function apiBaseUrl(): string | null {
  const extra = Constants.expoConfig?.extra as { apiUrl?: unknown } | undefined;
  const fromExtra = typeof extra?.apiUrl === 'string' ? extra.apiUrl.trim() : '';
  const fromEnv = (process.env.EXPO_PUBLIC_API_URL ?? '').trim();
  const url = fromExtra || fromEnv;
  return url ? url.replace(/\/$/, '') : null;
}

export function shouldUseMock(): boolean {
  const flag = (process.env.EXPO_PUBLIC_USE_MOCK ?? '').trim().toLowerCase();
  if (flag === '1' || flag === 'true') return true;
  return apiBaseUrl() === null;
}
