import { render, screen } from '@testing-library/react-native';

import { ChangeText, CompanyChip, LoadingScreen, RangeBar } from '@/components';
import { colors } from '@/theme';

test('RangeBar describes the range in words', async () => {
  await render(<RangeBar label="Cash in 3 months" range={{ p10: 151000, p50: 199000, p90: 238000, unit: 'usd' }} />);
    expect(
    screen.getByLabelText('Cash in 3 months: most likely $199K, likely range $151K to $238K'),
  ).toBeTruthy();
  expect(screen.getByText('Most likely $199K')).toBeTruthy();
});

test('ChangeText pairs color with an arrow and words', async () => {
  await render(
    <ChangeText change={{ value: 1.3, unit: 'percent', direction: 'down', good: false, period: 'vs last month' }} />,
  );
  const text = screen.getByText('↓ down 1.3% vs last month');
  expect(text).toHaveStyle({ color: colors.bad });
});

test('LoadingScreen shows the status text', async () => {
  await render(<LoadingScreen label="Opening GaltonKS…" detail="Checking your sign-in and agreements." />);
  expect(screen.getByTestId('loading-screen')).toBeTruthy();
  expect(screen.getByText('Opening GaltonKS…')).toBeTruthy();
  expect(screen.getByText('Checking your sign-in and agreements.')).toBeTruthy();
});

test('CompanyChip falls back to gold without a company accent', async () => {
  await render(<CompanyChip name="Harbor & Pine" accent={null} />);
  expect(screen.getByText('Harbor & Pine')).toBeTruthy();
  expect(screen.getByTestId('accent-dot')).toHaveStyle({ backgroundColor: colors.gold });
});
