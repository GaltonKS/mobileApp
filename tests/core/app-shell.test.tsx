import { userEvent } from '@testing-library/react-native';
import { renderRouter, screen, waitFor } from 'expo-router/testing-library';

import { setApiClient } from '@/api';
import { createMockClient, harbor } from '@/api/mock';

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

function signInSampleUser() {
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

test('signing in from the sign-in screen reaches the app', async () => {
  await renderRouter('./src/app', { initialUrl: '/' });
  expect(await screen.findByTestId('sign-in-screen')).toBeTruthy();

  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  await user.type(screen.getByLabelText('Email'), 'dana@harborpine.example');
  await user.type(screen.getByLabelText('Password'), 'secret');
  await user.press(screen.getByRole('button', { name: 'Sign in' }));
  await waitFor(() => expect(screen.getByTestId('overview-screen')).toBeTruthy());
});
