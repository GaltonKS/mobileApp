import { createContext, useCallback, useContext, useEffect, useState, type PropsWithChildren } from 'react';

import { isCurrentConsent, loadConsent, saveConsent, type LegalConsent } from './consentStorage';

export type LegalConsentStatus = 'restoring' | 'needed' | 'accepted';

type LegalConsentContextValue = {
  status: LegalConsentStatus;
  consent: LegalConsent | null;
  accept: () => Promise<void>;
};

const LegalConsentContext = createContext<LegalConsentContextValue | null>(null);

type LegalConsentProviderProps = PropsWithChildren<{
  /** For tests: start accepted or needing consent, and skip restoring from SecureStore. */
  initialAccepted?: boolean;
}>;

export function LegalConsentProvider({ children, initialAccepted }: LegalConsentProviderProps) {
  const skipRestore = initialAccepted !== undefined;
  const [consent, setConsent] = useState<LegalConsent | null>(null);
  const [restoring, setRestoring] = useState(!skipRestore);
  const [accepted, setAccepted] = useState(skipRestore ? initialAccepted : false);

  useEffect(() => {
    if (skipRestore) return;
    let cancelled = false;
    loadConsent().then((saved) => {
      if (cancelled) return;
      setConsent(saved);
      setAccepted(isCurrentConsent(saved));
      setRestoring(false);
    });
    return () => {
      cancelled = true;
    };
  }, [skipRestore]);

  const accept = useCallback(async () => {
    const saved = await saveConsent();
    setConsent(saved);
    setAccepted(true);
    setRestoring(false);
  }, []);

  const status: LegalConsentStatus = restoring ? 'restoring' : accepted ? 'accepted' : 'needed';

  return (
    <LegalConsentContext.Provider value={{ status, consent, accept }}>{children}</LegalConsentContext.Provider>
  );
}

function useLegalConsentContext(): LegalConsentContextValue {
  const ctx = useContext(LegalConsentContext);
  if (!ctx) throw new Error('Legal consent hooks must be used inside LegalConsentProvider');
  return ctx;
}

/** 'restoring' while saved consent is read on launch. */
export function useLegalConsentStatus(): LegalConsentStatus {
  return useLegalConsentContext().status;
}

/** Record that the user agreed to the current Terms and Privacy Policy. */
export function useAcceptLegal(): () => Promise<void> {
  return useLegalConsentContext().accept;
}
