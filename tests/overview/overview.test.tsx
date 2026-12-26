import { act, screen, userEvent, within } from '@testing-library/react-native';

import { OverviewScreen } from '@/features/overview';
import { TAB_BAR_HEIGHT } from '@/components';
import { spacing } from '@/theme';
import type { Overview } from '@/types';

import { harbor, mesa, renderWithProviders } from '../utils';

const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  useRouter: () => ({ push: mockPush }),
}));

beforeEach(() => mockPush.mockClear());

const user = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

describe.each([harbor, mesa])('with $config.name config', (company) => {
  test('greets the user, shows the company chip and the tenant headline metrics', async () => {
    await renderWithProviders(<OverviewScreen />, { tenant: company.config });

    expect(await screen.findByText(`Hi, ${company.user.firstName}`)).toBeTruthy();
    expect(screen.getByLabelText(company.config.name)).toBeTruthy();
    await screen.findByTestId('cash-card');

    expect(screen.getByText('This month')).toBeTruthy();
    expect(screen.getByTestId('metrics-grid')).toBeTruthy();

    const shown = company.config.headlineMetrics.slice(0, 4);
    expect(shown.length).toBeLessThanOrEqual(4);
    for (const id of shown) {
      const tile = screen.getByTestId(`metric-${id}`);
      const label = company.config.vocabulary[id] ?? company.overview.metrics.find((m) => m.id === id)?.label;
      expect(within(tile).getByText(label as string)).toBeTruthy();
    }
    expect(screen.getAllByTestId(/^metric-/)).toHaveLength(shown.length);
  });

  test('cash card shows most likely cash and range, and opens the forecast', async () => {
    await renderWithProviders(<OverviewScreen />, { tenant: company.config });
    const card = await screen.findByTestId('cash-card');
    expect(within(card).getByText(/Most likely/)).toBeTruthy();
    expect(within(card).getByText(`${company.config.vocabulary.cash} today`)).toBeTruthy();

    await user().press(card);
    expect(mockPush).toHaveBeenCalledWith('/forecast');
  });

  test('next steps open the right routes', async () => {
    await renderWithProviders(<OverviewScreen />, { tenant: company.config });
    await screen.findByTestId('cash-card');
    expect(company.overview.nextSteps).toHaveLength(2);

    for (const step of company.overview.nextSteps) {
      await user().press(screen.getByText(step.title));
      const a = step.action;
      const expected =
        a.type === 'ask'
          ? `/ask?question=${encodeURIComponent(a.question)}`
          : a.type === 'saved'
            ? `/saved/${a.savedIdeaId}`
            : '/forecast';
      expect(mockPush).toHaveBeenLastCalledWith(expected);
    }
  });
});

test('insets the overview above the tab bar so the This month grid can sit fully above it', async () => {
  await renderWithProviders(<OverviewScreen />);
  await screen.findByTestId('metrics-grid');
  // Jest safe-area mock uses a 0 bottom inset, so the reserved space is the bar plus its gaps.
  const reserved = spacing.md + TAB_BAR_HEIGHT + spacing.md;
  expect(screen.getByTestId('overview-screen')).toHaveStyle({ paddingBottom: reserved });
});

test('shows changes with an arrow and words', async () => {
  await renderWithProviders(<OverviewScreen />, { tenant: mesa.config });
  const tile = await screen.findByTestId('metric-revenue');
  expect(within(tile).getByText(/↓ down 3\.1% vs last month/)).toBeTruthy();
  expect(within(tile).getByLabelText(/needs attention/)).toBeTruthy();
});

test('never shows more than four headline metrics', async () => {
  const tenant = {
    ...harbor.config,
    headlineMetrics: ['revenue', 'grossMargin', 'receivables', 'payables', 'breakeven'],
  };
  await renderWithProviders(<OverviewScreen />, { tenant });
  await screen.findByTestId('cash-card');
  expect(screen.getAllByTestId(/^metric-/).length).toBeLessThanOrEqual(4);
});

test('shows a loading state', async () => {
  await renderWithProviders(<OverviewScreen />, { mock: { latencyMs: 60_000 } });
  expect(screen.getByLabelText('Loading your overview…')).toBeTruthy();
});

test('shows an error state with retry', async () => {
  const { api, queryClient } = await renderWithProviders(<OverviewScreen />);
  await screen.findByTestId('cash-card');
  api.getOverview = () => Promise.reject(new Error('offline'));
  await act(async () => {
    await queryClient.refetchQueries({ queryKey: ['overview'] });
  });
  expect(await screen.findByText("We couldn't load your overview.")).toBeTruthy();
  expect(screen.getByText('Try again')).toBeTruthy();
});

test('shows an empty state when there is nothing to show', async () => {
  const empty: Overview = { ...harbor.overview, metrics: [], nextSteps: [] };
  const { api, queryClient } = await renderWithProviders(<OverviewScreen />);
  await screen.findByTestId('cash-card');
  api.getOverview = () => Promise.resolve(empty);
  await act(async () => {
    await queryClient.refetchQueries({ queryKey: ['overview'] });
  });
  expect(await screen.findByText('Nothing to show yet')).toBeTruthy();
});
