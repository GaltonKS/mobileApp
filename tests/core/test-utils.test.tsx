import { screen } from '@testing-library/react-native';

import { AppText } from '@/components';
import { useSession } from '@/features/auth';
import { useTenant, useTerm } from '@/tenant';

import { mesa, renderWithProviders } from '../utils';

function Probe() {
  const tenant = useTenant();
  const term = useTerm();
  const session = useSession();
  return (
    <AppText>
      {tenant.name} | {term('cash', 'Cash')} | {session?.user.firstName ?? 'signed out'}
    </AppText>
  );
}

test('renderWithProviders defaults to the first sample company', async () => {
  await renderWithProviders(<Probe />);
  expect(screen.getByText('Harbor & Pine | Cash in the bank | Dana')).toBeTruthy();
});

test('renderWithProviders can render as the second company, or signed out', async () => {
  await renderWithProviders(<Probe />, { tenant: mesa.config, session: null });
  expect(screen.getByText('Mesa Coffee Roasters | Cash on hand | signed out')).toBeTruthy();
});
