import * as SecureStore from 'expo-secure-store';

import { privacyPolicy } from './privacy';
import { termsAndConditions } from './terms';

/** Device-level record that the current legal documents were accepted. Not a session token. */
export const LEGAL_CONSENT_KEY = 'galtonks.legalConsent';
const KEY = LEGAL_CONSENT_KEY;

export type LegalConsent = {
  termsVersion: string;
  privacyVersion: string;
  acceptedAt: string;
};

export const CURRENT_TERMS_VERSION = termsAndConditions.version;
export const CURRENT_PRIVACY_VERSION = privacyPolicy.version;

function isConsent(value: unknown): value is LegalConsent {
  const c = value as LegalConsent | null;
  return (
    !!c &&
    typeof c.termsVersion === 'string' &&
    typeof c.privacyVersion === 'string' &&
    typeof c.acceptedAt === 'string'
  );
}

export function isCurrentConsent(consent: LegalConsent | null): boolean {
  return (
    !!consent &&
    consent.termsVersion === CURRENT_TERMS_VERSION &&
    consent.privacyVersion === CURRENT_PRIVACY_VERSION
  );
}

/** Saved consent, or null if there is none or it is unreadable. */
export async function loadConsent(): Promise<LegalConsent | null> {
  try {
    const raw = await SecureStore.getItemAsync(KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isConsent(parsed)) {
      await clearConsent();
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function saveConsent(): Promise<LegalConsent> {
  const consent: LegalConsent = {
    termsVersion: CURRENT_TERMS_VERSION,
    privacyVersion: CURRENT_PRIVACY_VERSION,
    acceptedAt: new Date().toISOString(),
  };
  await SecureStore.setItemAsync(KEY, JSON.stringify(consent));
  return consent;
}

export async function clearConsent(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(KEY);
  } catch {
    // Nothing more we can do.
  }
}
