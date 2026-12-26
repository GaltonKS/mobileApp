export { ConsentScreen } from './ConsentScreen';
export { LegalConsentProvider, useAcceptLegal, useLegalConsentStatus, type LegalConsentStatus } from './LegalConsentProvider';
export { LegalDocumentScreen } from './LegalDocumentScreen';
export { privacyPolicy } from './privacy';
export { termsAndConditions } from './terms';
export {
  CURRENT_PRIVACY_VERSION,
  CURRENT_TERMS_VERSION,
  LEGAL_CONSENT_KEY,
  loadConsent,
  saveConsent,
} from './consentStorage';
