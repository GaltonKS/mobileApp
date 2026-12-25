import { act, screen, userEvent } from '@testing-library/react-native';

import { SystemsScreen } from '@/features/systems';

import { harbor, mesa, renderWithProviders } from '../utils';

test('connected: shows status in words and relative last sync', async () => {
  await renderWithProviders(<SystemsScreen />, { tenant: harbor.config });
  expect(await screen.findByText('QuickBooks Online')).toBeTruthy();
  expect(screen.getByText('Connected')).toBeTruthy();
  expect(screen.getByText(/Last synced .+ ago|Last synced [A-Z][a-z]{2} \d/)).toBeTruthy();
  expect(screen.queryByText(/contact GaltonKS/i)).toBeNull();
});

test('needs attention: explains what to do', async () => {
  await renderWithProviders(<SystemsScreen />, { tenant: mesa.config });
  expect(await screen.findByText('Needs attention')).toBeTruthy();
  expect(screen.getByText(/contact GaltonKS/i)).toBeTruthy();
  expect(screen.getByText(/sign in again/i)).toBeTruthy();
});

test.each([
  ['syncing', 'Syncing'],
  ['not_connected', 'Not connected'],
] as const)('%s status shows the words "%s"', async (status, words) => {
  const lastSync = new Date(Date.now() - 2 * 3600_000).toISOString();
  const { api, queryClient } = await renderWithProviders(<SystemsScreen />);
  await screen.findByText('Connected');
  api.getConnections = async () => [
    { id: 'c', system: 'quickbooks', name: 'QuickBooks Online', status, lastSync },
  ];
  await act(async () => {
    await queryClient.invalidateQueries();
  });
  expect(await screen.findByText(words)).toBeTruthy();
  expect(screen.getByText('Last synced 2 hours ago')).toBeTruthy();
});

test('shows links to the terms and privacy policy', async () => {
  await renderWithProviders(<SystemsScreen />);
  expect(await screen.findByRole('link', { name: 'Terms and Conditions' })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Privacy Policy' })).toBeTruthy();
});

test('sign out button signs the user out', async () => {
  const { api } = await renderWithProviders(<SystemsScreen />);
  const spy = jest.spyOn(api, 'signOut');
  const user = userEvent.setup();
  await user.press(await screen.findByRole('button', { name: 'Sign out' }));
  expect(spy).toHaveBeenCalled();
});
