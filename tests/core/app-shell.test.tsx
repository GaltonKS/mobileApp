import { userEvent } from '@testing-library/react-native';
import { act, renderRouter, screen, waitFor } from 'expo-router/testing-library';

import { setApiClient } from '@/api';
import { createMockClient } from '@/api/mock';

jest.mock('expo-font', () => ({ ...jest.requireActual('expo-font'), useFonts: () => [true, null] }));

beforeEach(() => {
  setApiClient(createMockClient({ latencyMs: 0 }));
});

test('signed in: shows the four tabs and moves between them', async () => {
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
  const { getPathname } = await renderRouter('./src/app', { initialUrl: '/saved/idea_h1' });
  expect(await screen.findByTestId('saved-idea-screen')).toBeTruthy();
  expect(getPathname()).toBe('/saved/idea_h1');
});

test('signing in from the sign-in screen reaches the app', async () => {
  // The Wave 0 auth stub starts signed in, so sign out through the hook first.
  const { useSignOut } = jest.requireActual('@/features/auth') as typeof import('@/features/auth');
  let signOut: (() => Promise<void>) | undefined;
  function Capture() {
    signOut = useSignOut();
    return null;
  }
  const Overview = jest.requireActual('@/features/overview').OverviewScreen;
  await renderRouter(
    {
      appDir: './src/app',
      overrides: {
        '(app)/(tabs)/index': () => (
          <>
            <Capture />
            <Overview />
          </>
        ),
      },
    },
    { initialUrl: '/' },
  );
  await screen.findByTestId('overview-screen');
  await act(() => signOut!());
  expect(await screen.findByTestId('sign-in-screen')).toBeTruthy();

  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  await user.press(screen.getByRole('button', { name: 'Continue with sample account' }));
  await waitFor(() => expect(screen.getByTestId('overview-screen')).toBeTruthy());
});
