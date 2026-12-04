import { screen, userEvent, waitFor } from '@testing-library/react-native';

import { SavedIdeaScreen, SavedIdeasScreen } from '@/features/saved';

import { harbor, mesa, renderWithProviders } from '../utils';

const mockParams = { id: 'idea_h1' };
const mockPush = jest.fn();
const mockNavigate = jest.fn();

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => mockParams,
  router: { push: (...a: unknown[]) => mockPush(...a), navigate: (...a: unknown[]) => mockNavigate(...a) },
}));

beforeEach(() => {
  mockPush.mockClear();
  mockNavigate.mockClear();
  mockParams.id = 'idea_h1';
});

test('list shows saved ideas newest first with date and most likely value', async () => {
  await renderWithProviders(<SavedIdeasScreen />);
  const first = await screen.findByText('Open a second showroom in April');
  expect(first).toBeTruthy();
  const titles = harbor.savedIdeas
    .slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map((i) => i.title);
  const rendered = screen.getAllByRole('button').map((b) => b.props.accessibilityLabel as string);
  expect(rendered.map((l) => titles.findIndex((t) => l.startsWith(t)))).toEqual(titles.map((_, i) => i));
  expect(screen.getAllByText(/Most likely/).length).toBe(titles.length);
});

test('tapping an idea opens its detail route', async () => {
  await renderWithProviders(<SavedIdeasScreen />);
  const user = userEvent.setup();
  await user.press(await screen.findByText('Open a second showroom in April'));
  expect(mockPush).toHaveBeenCalledWith({ pathname: '/saved/[id]', params: { id: 'idea_h1' } });
});

test('empty state points to Ask', async () => {
  await renderWithProviders(<SavedIdeasScreen />, { tenant: mesa.config });
  const user = userEvent.setup();
  expect(await screen.findByText('Nothing saved yet')).toBeTruthy();
  await user.press(screen.getByRole('button', { name: 'Go to Ask' }));
  expect(mockNavigate).toHaveBeenCalledWith('/ask');
});

test('list shows an error state when a refresh fails', async () => {
  const { api, queryClient } = await renderWithProviders(<SavedIdeasScreen />);
  await screen.findByText('Open a second showroom in April');
  jest.spyOn(api, 'listSavedIdeas').mockRejectedValue(new Error('offline'));
  await queryClient.invalidateQueries();
  expect(await screen.findByText('Try again')).toBeTruthy();
});

test('detail shows answer, range and assumptions, and logs the open', async () => {
  const { api } = await renderWithProviders(<SavedIdeaScreen />);
  const idea = harbor.savedIdeas[0];
  expect(await screen.findByText(idea.result.answer)).toBeTruthy();
  expect(screen.getByTestId('range-marker')).toBeTruthy();
  for (const a of idea.result.assumptions) expect(screen.getByText(`• ${a}`)).toBeTruthy();
  await waitFor(() => expect(api.events.some((e) => e.name === 'saved_idea_opened')).toBe(true));
  expect(JSON.stringify(api.events)).not.toMatch(/92000|answer/);
});

test('detail shows an error state when the idea is missing', async () => {
  mockParams.id = 'nope';
  await renderWithProviders(<SavedIdeaScreen />);
  expect(await screen.findByText(/couldn't open that saved idea/)).toBeTruthy();
});
