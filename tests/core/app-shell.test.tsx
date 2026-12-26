import { userEvent } from '@testing-library/react-native';
import { renderRouter, screen, waitFor } from 'expo-router/testing-library';

import { setApiClient } from '@/api';
import { createMockClient, harbor } from '@/api/mock';
import { CURRENT_PRIVACY_VERSION, CURRENT_TERMS_VERSION, LEGAL_CONSENT_KEY } from '@/features/legal';

jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));

const mockStore = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (k: string) => mockStore.get(k) ?? null),
  setItemAsync: jest.fn(async (k: string, v: string) => void mockStore.set(k, v)),
  deleteItemAsync: jest.fn(async (k: string) => void mockStore.delete(k)),
}));

beforeEach(() => {
  mockStore.clear();
  setApiClient(createMockClient({ latencyMs: 0 }));
});

function acceptCurrentLegal() {
  mockStore.set(
    LEGAL_CONSENT_KEY,
    JSON.stringify({
      termsVersion: CURRENT_TERMS_VERSION,
      privacyVersion: CURRENT_PRIVACY_VERSION,
      acceptedAt: '2026-12-01T00:00:00Z',
    }),
  );
}

function signInSampleUser() {
  acceptCurrentLegal();
  mockStore.set(
    'galtonks.session',
    JSON.stringify({
      token: `mock-token-${harbor.config.id}`,
      user: harbor.user,
      tenantId: harbor.config.id,
      expiresAt: '2099-01-01T00:00:00Z',
    }),
  );
}

test('signed in: shows the four tabs and moves between them', async () => {
  signInSampleUser();
  await renderRouter('./src/app', { initialUrl: '/' });

  expect(await screen.findByTestId('overview-screen')).toBeTruthy();
  for (const tab of ['Overview', 'Saved', 'Systems', 'Ask']) {
    expect(screen.getByRole('tab', { name: tab })).toBeTruthy();
    expect(screen.getByText(tab)).toBeTruthy();
  }

  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  await user.press(screen.getByRole('tab', { name: 'Ask' }));
  expect(await screen.findByTestId('ask-screen')).toBeTruthy();
});

test('detail routes render their feature screens', async () => {
  signInSampleUser();
  const { getPathname } = await renderRouter('./src/app', { initialUrl: '/saved/idea_h1' });
  expect(await screen.findByTestId('saved-idea-screen')).toBeTruthy();
  expect(getPathname()).toBe('/saved/idea_h1');
});

test('without legal consent, the app shows the agreement screen first', async () => {
  await renderRouter('./src/app', { initialUrl: '/' });
  expect(await screen.findByTestId('legal-consent-screen')).toBeTruthy();
  expect(screen.queryByTestId('sign-in-screen')).toBeNull();
  expect(screen.queryByTestId('overview-screen')).toBeNull();
});

test('a saved session still waits for legal consent', async () => {
  mockStore.set(
    'galtonks.session',
    JSON.stringify({
      token: `mock-token-${harbor.config.id}`,
      user: harbor.user,
      tenantId: harbor.config.id,
      expiresAt: '2099-01-01T00:00:00Z',
    }),
  );
  await renderRouter('./src/app', { initialUrl: '/' });
  expect(await screen.findByTestId('legal-consent-screen')).toBeTruthy();
  expect(screen.queryByTestId('overview-screen')).toBeNull();
});

test('accepting the terms and privacy policy opens sign-in', async () => {
  await renderRouter('./src/app', { initialUrl: '/' });
  expect(await screen.findByTestId('legal-consent-screen')).toBeTruthy();

  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  expect(screen.getByRole('button', { name: 'Agree and continue' })).toBeDisabled();
  await user.press(screen.getByTestId('accept-terms'));
  await user.press(screen.getByTestId('accept-privacy'));
  await user.press(screen.getByRole('button', { name: 'Agree and continue' }));
  expect(await screen.findByTestId('sign-in-screen')).toBeTruthy();
  expect(mockStore.has(LEGAL_CONSENT_KEY)).toBe(true);
});

test('signing in from the sign-in screen reaches the app', async () => {
  acceptCurrentLegal();
  await renderRouter('./src/app', { initialUrl: '/' });
  expect(await screen.findByTestId('sign-in-screen')).toBeTruthy();

  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  await user.type(screen.getByLabelText('Email'), 'dana@harborpine.example');
  await user.type(screen.getByLabelText('Password'), 'secret');
  await user.press(screen.getByRole('button', { name: 'Sign in' }));
  await waitFor(() => expect(screen.getByTestId('overview-screen')).toBeTruthy());
});
