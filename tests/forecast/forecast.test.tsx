import { screen, userEvent, within } from '@testing-library/react-native';

import { mockForecast } from '@/api/mock';
import { chartDomain, ForecastScreen } from '@/features/forecast';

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
    const f = mockForecast(company, '3m');
    expect(within(card).getByText(`${company.config.vocabulary.cash} today`)).toBeTruthy();
    expect(within(card).getByText(/Most likely in 3 months/)).toBeTruthy();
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

    await user().press(screen.getByTestId('range-6m'));
    expect(await screen.findByText(/Most likely in 6 months/)).toBeTruthy();
    expect(spy).toHaveBeenCalledWith('6m');

    await user().press(screen.getByTestId('range-12m'));
    expect(await screen.findByText(/Most likely in 12 months/)).toBeTruthy();
    expect(spy).toHaveBeenCalledWith('12m');
  });
});

test('chart scale includes both the cash range and the safety line', async () => {
  await renderWithProviders(<ForecastScreen />);
  await screen.findByTestId('today-vs-likely');
  const forecast = mockForecast(harbor, '3m');
  const { min, max } = chartDomain(forecast);
  const cashLow = Math.min(...forecast.points.map((p) => p.p10));
  const cashHigh = Math.max(...forecast.points.map((p) => p.p90));

  expect(forecast.safetyLine).toBe(60_000);
  expect(min).toBeLessThanOrEqual(forecast.safetyLine as number);
  expect(max).toBeGreaterThanOrEqual(cashHigh);
  expect(min).toBeLessThanOrEqual(cashLow);
  expect(max).toBeGreaterThan(180_000);
  expect(min).toBeLessThan(100_000);

  const ticks = screen.getAllByTestId(/^chart-tick-/);
  const tickValues = ticks.map((tick) => Number(String(tick.props.testID).replace('chart-tick-', '')));
  expect(Math.min(...tickValues)).toBeLessThanOrEqual(100_000);
  expect(Math.max(...tickValues)).toBeGreaterThanOrEqual(180_000);
  expect(screen.getByText('Safety line ($60K)')).toBeTruthy();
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
