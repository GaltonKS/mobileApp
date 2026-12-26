import { screen, userEvent } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';

import { ConsentScreen, LegalDocumentScreen, privacyPolicy, termsAndConditions } from '@/features/legal';
import { LegalConsentProvider } from '@/features/legal';
import { renderWithProviders } from '../utils';

const mockStore = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (k: string) => mockStore.get(k) ?? null),
  setItemAsync: jest.fn(async (k: string, v: string) => void mockStore.set(k, v)),
  deleteItemAsync: jest.fn(async (k: string) => void mockStore.delete(k)),
}));

beforeEach(() => {
  mockStore.clear();
  jest.clearAllMocks();
});

test('privacy policy screen shows the draft notice and first section', async () => {
  await renderWithProviders(<LegalDocumentScreen document={privacyPolicy} />);
  expect(screen.getByTestId('privacy-screen')).toBeTruthy();
  expect(screen.getByText('Privacy Policy')).toBeTruthy();
  expect(screen.getByText(/DRAFT v3 for System II/)).toBeTruthy();
  expect(screen.getByText('1. Who we are and what this covers')).toBeTruthy();
  expect(screen.getAllByText(/privacy@galtonks.com/).length).toBeGreaterThan(0);
});

test('terms screen shows the draft notice and agreement section', async () => {
  await renderWithProviders(<LegalDocumentScreen document={termsAndConditions} />);
  expect(screen.getByTestId('terms-screen')).toBeTruthy();
  expect(screen.getByText('Terms and Conditions')).toBeTruthy();
  expect(screen.getByText(/DRAFT v2 for System II/)).toBeTruthy();
  expect(screen.getByText('1. The agreement')).toBeTruthy();
  expect(screen.getByText(/Minnesota law governs these Terms/)).toBeTruthy();
});

test('consent stays blocked until both documents are accepted, then saves consent', async () => {
  await renderWithProviders(
    <LegalConsentProvider initialAccepted={false}>
      <ConsentScreen />
    </LegalConsentProvider>,
    { session: null },
  );

  const user = userEvent.setup();
  expect(screen.getByRole('button', { name: 'Agree and continue' })).toBeDisabled();

  await user.press(screen.getByTestId('accept-terms'));
  expect(screen.getByRole('button', { name: 'Agree and continue' })).toBeDisabled();

  await user.press(screen.getByTestId('accept-privacy'));
  expect(screen.getByRole('button', { name: 'Agree and continue' })).not.toBeDisabled();

  await user.press(screen.getByRole('button', { name: 'Agree and continue' }));
  expect(SecureStore.setItemAsync).toHaveBeenCalled();
  expect(mockStore.has('galtonks.legalConsent')).toBe(true);
});
