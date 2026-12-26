import { act, fireEvent, screen, userEvent, waitFor } from '@testing-library/react-native';

import { AskScreen } from '@/features/ask';

import { harbor, mesa, renderWithProviders } from '../utils';

let mockParams: { question?: string } = {};
jest.mock('expo-router', () => ({
  ...jest.requireActual('expo-router'),
  useLocalSearchParams: () => mockParams,
}));

beforeEach(() => {
  mockParams = {};
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

const poll = () => act(async () => void jest.advanceTimersByTime(1500));

async function type(text: string) {
  await fireEvent.changeText(screen.getByLabelText('Your question'), text);
  await fireEvent.press(screen.getByRole('button', { name: 'Send' }));
}

test('empty state greets by first name and shows tenant starter questions', async () => {
  await renderWithProviders(<AskScreen />);
  expect(screen.getByText(`Hey ${harbor.user.firstName}, I'm Galton`)).toBeTruthy();
  expect(screen.getByLabelText('GaltonKS')).toBeTruthy();
  expect(screen.getByText('Try asking')).toBeTruthy();
  expect(screen.getByTestId('starter-questions')).toBeTruthy();
  for (const q of harbor.config.starterQuestions) expect(screen.getByText(q)).toBeTruthy();
  expect(screen.queryByLabelText(/voice/i)).toBeNull();
});

test('uses the starter questions of the signed-in company', async () => {
  await renderWithProviders(<AskScreen />, { tenant: mesa.config });
  for (const q of mesa.config.starterQuestions) expect(screen.getByText(q)).toBeTruthy();
});

test('send is disabled until there is a question', async () => {
  await renderWithProviders(<AskScreen />);
  expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
});

test('asking polls the job, shows working state, then the answer', async () => {
  const { api } = await renderWithProviders(<AskScreen />);
  await type('Can we hire in March?');

  expect(await screen.findByText('Working on it…')).toBeTruthy();
  await poll();
  expect(screen.getByText('Working on it…')).toBeTruthy();
  await poll();

  expect(await screen.findByTestId('ask-answer')).toBeTruthy();
  expect(screen.queryByText('Working on it…')).toBeNull();
  expect(screen.getByTestId('range-marker')).toBeTruthy();
  expect(screen.queryByText(/^•/)).toBeNull(); // assumptions collapsed

  const names = api.events.map((e) => e.name);
  expect(names).toContain('question_asked');
  expect(names).toContain('answer_shown');
});

test('assumptions expand when tapped', async () => {
  await renderWithProviders(<AskScreen />);
  await type('Question');
  await poll();
  await poll();
  await fireEvent.press(await screen.findByText('What I assumed'));
  expect(screen.getAllByText(/^•/).length).toBeGreaterThan(0);
});

test('Save calls the saved-ideas endpoint and confirms', async () => {
  const { api } = await renderWithProviders(<AskScreen />);
  const before = (await api.listSavedIdeas()).length;
  await type('Question');
  await poll();
  await poll();
  await fireEvent.press(await screen.findByRole('button', { name: 'Save this idea' }));

  expect(await screen.findByText('Saved. You can find it under Saved.')).toBeTruthy();
  expect((await api.listSavedIdeas()).length).toBe(before + 1);
  expect(api.events.map((e) => e.name)).toContain('idea_saved');
});

test('a failed job shows the failure state and retry asks again', async () => {
  await renderWithProviders(<AskScreen />);
  await type('please fail');
  await poll();
  await poll();

  expect(await screen.findByText('Galton could not work that out. Try asking another way.')).toBeTruthy();

  await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('Working on it…')).toBeTruthy();
});

test('the question route param is asked straight away', async () => {
  mockParams = { question: 'What if sales drop?' };
  const { api } = await renderWithProviders(<AskScreen />);
  expect(await screen.findByText('Working on it…')).toBeTruthy();
  expect(screen.getByText('What if sales drop?')).toBeTruthy();
  await poll();
  await poll();
  expect(await screen.findByTestId('ask-answer')).toBeTruthy();
  expect(api.events.filter((e) => e.name === 'question_asked')).toHaveLength(1);
});

test('tapping a starter question asks it', async () => {
  await renderWithProviders(<AskScreen />);
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  await user.press(screen.getByText(harbor.config.starterQuestions[0]));
  await waitFor(() => expect(screen.getByText('Working on it…')).toBeTruthy());
});
