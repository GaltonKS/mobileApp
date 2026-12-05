import { screen, userEvent, within } from '@testing-library/react-native';

import { mockForecast } from '@/api/mock';
import { ForecastScreen } from '@/features/forecast';

import { harbor, mesa, renderWithProviders } from '../utils';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

const user = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

describe.each([harbor, mesa])('with $config.name config', (company) => {
  test('shows today vs most likely as numbers, two stat tiles and the chart summary', async () => {
    await renderWithProviders(<ForecastScreen />, { tenant: company.config });
    const card = await screen.findByTestId('today-vs-likely');
    const f = mockForecast(company, '13w');
    expect(within(card).getByText(`${company.config.vocabulary.cash} today`)).toBeTruthy();
    expect(within(card).getByText(/Most likely in 13 weeks/)).toBeTruthy();
    expect(within(card).getAllByText(/^-?\$[\d,]+$/)).toHaveLength(2);

    expect(screen.getAllByTestId(/^stat-tile-/)).toHaveLength(2);
    for (const s of f.stats) expect(screen.getByText(s.label)).toBeTruthy();

    const chart = screen.getByTestId('forecast-chart');
    expect(chart.props.accessibilityLabel).toMatch(/Chart of likely cash/);
    expect(chart.props.accessibilityLabel).toMatch(/safety line/);
  });

  test('switching the range refetches the forecast', async () => {
    const { api } = await renderWithProviders(<ForecastScreen />, { tenant: company.config });
    const spy = jest.spyOn(api, 'getForecast');
    await screen.findByTestId('today-vs-likely');

    await user().press(screen.getByTestId('range-4w'));
    expect(await screen.findByText(/Most likely in 4 weeks/)).toBeTruthy();
    expect(spy).toHaveBeenCalledWith('4w');

    await user().press(screen.getByTestId('range-6m'));
    expect(await screen.findByText(/Most likely in 6 months/)).toBeTruthy();
    expect(spy).toHaveBeenCalledWith('6m');
  });
});

test('"How this is worked out" is collapsed and shows P10/P50/P90 when opened', async () => {
  await renderWithProviders(<ForecastScreen />);
  await screen.findByTestId('today-vs-likely');
  expect(screen.queryByText(/P50/)).toBeNull();

  await user().press(screen.getByText('How this is worked out'));
  expect(screen.getAllByText(/P10/).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/P50/).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/P90/).length).toBeGreaterThan(0);
});
