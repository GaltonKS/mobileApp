import { fireEvent, userEvent } from '@testing-library/react-native';
import { renderRouter, screen, waitFor } from 'expo-router/testing-library';

import { setApiClient } from '@/api';
import { createMockClient, harbor } from '@/api/mock';
import { sessionFor } from '../utils';

jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));

// The app restores its session from SecureStore on launch, so seed an in-memory one.
const mockStore = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (k: string) => mockStore.get(k) ?? null),
  setItemAsync: jest.fn(async (k: string, v: string) => void mockStore.set(k, v)),
  deleteItemAsync: jest.fn(async (k: string) => void mockStore.delete(k)),
}));

function saveSignedInSession() {
  mockStore.set('galtonks.session', JSON.stringify(sessionFor(harbor)));
}

beforeEach(() => {
  mockStore.clear();
  setApiClient(createMockClient({ latencyMs: 0 }));
});

test('signed in: shows the four tabs and moves between them', async () => {
  saveSignedInSession();
  await renderRouter('./src/app', { initialUrl: '/' });

  expect(await screen.findByTestId('overview-screen')).toBeTruthy();
  for (const tab of ['Overview', 'Saved', 'Systems', 'Ask']) {
    expect(screen.getByRole('tab', { name: tab })).toBeTruthy();
  }

  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  await user.press(screen.getByRole('tab', { name: 'Ask' }));
  expect(await screen.findByTestId('ask-screen')).toBeTruthy();
});

test('detail routes render their feature screens', async () => {
  saveSignedInSession();
  const { getPathname } = await renderRouter('./src/app', { initialUrl: '/saved/idea_h1' });
  expect(await screen.findByTestId('saved-idea-screen')).toBeTruthy();
  expect(getPathname()).toBe('/saved/idea_h1');
});

test('signing in from the sign-in screen reaches the app', async () => {
  // No saved session: the app starts signed out and shows the sign-in screen.
  await renderRouter('./src/app', { initialUrl: '/' });
  expect(await screen.findByTestId('sign-in-screen')).toBeTruthy();

  await fireEvent.changeText(screen.getByLabelText('Email'), 'dana@harborpine.example');
  await fireEvent.changeText(screen.getByLabelText('Password'), 'hunter2');
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  await user.press(screen.getByRole('button', { name: 'Sign in' }));
  await waitFor(() => expect(screen.getByTestId('overview-screen')).toBeTruthy());
});
