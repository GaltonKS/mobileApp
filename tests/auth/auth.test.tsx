import { act, fireEvent, renderHook, screen, userEvent, waitFor } from '@testing-library/react-native';
import * as SecureStore from 'expo-secure-store';
import type { PropsWithChildren } from 'react';

import { createQueryClient, QueryProvider, setApiClient } from '@/api';
import { createMockClient } from '@/api/mock';
import { AuthProvider, SignInScreen, useAuthStatus, useSession, useSignIn, useSignOut } from '@/features/auth';
import { renderWithProviders } from '../utils';

const mockStore = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (k: string) => mockStore.get(k) ?? null),
  setItemAsync: jest.fn(async (k: string, v: string) => void mockStore.set(k, v)),
  deleteItemAsync: jest.fn(async (k: string) => void mockStore.delete(k)),
}));

const mockAsyncStorageSetItem = jest.fn();
jest.mock('@react-native-async-storage/async-storage', () => ({ setItem: mockAsyncStorageSetItem }), { virtual: true });

const clients: ReturnType<typeof createQueryClient>[] = [];
afterEach(() => {
  clients.splice(0).forEach((c) => c.clear());
});

beforeEach(() => {
  mockStore.clear();
  jest.clearAllMocks();
  setApiClient(createMockClient({ latencyMs: 0 }));
});

function wrapper(queryClient = createQueryClient()) {
  clients.push(queryClient);
  return function Wrapper({ children }: PropsWithChildren) {
    return (
      <QueryProvider client={queryClient}>
        <AuthProvider>{children}</AuthProvider>
      </QueryProvider>
    );
  };
}

const useAll = () => ({ status: useAuthStatus(), session: useSession(), signIn: useSignIn(), signOut: useSignOut() });

describe('session handling', () => {
  it('starts signed out with no saved session, after restoring', async () => {
    const { result } = await renderHook(useAll, { wrapper: wrapper() });
    await waitFor(() => expect(result.current.status).toBe('signedOut'));
    expect(result.current.session).toBeNull();
  });

  it('reports restoring while SecureStore is read', async () => {
    let release: (v: string | null) => void = () => {};
    (SecureStore.getItemAsync as jest.Mock).mockImplementationOnce(() => new Promise((r) => (release = r)));
    const { result } = await renderHook(useAll, { wrapper: wrapper() });
    expect(result.current.status).toBe('restoring');
    await act(async () => release(null));
    expect(result.current.status).toBe('signedOut');
  });

  it('restores a saved session on launch and gives it to the API client', async () => {
    const saved = {
      token: 'mock-token-tenant_harbor',
      user: { id: 'u1', firstName: 'Dana', email: 'dana@x.example' },
      tenantId: 'tenant_harbor',
      expiresAt: '2099-01-01T00:00:00Z',
    };
    mockStore.set('galtonks.session', JSON.stringify(saved));
    const { result } = await renderHook(useAll, { wrapper: wrapper() });
    await waitFor(() => expect(result.current.status).toBe('signedIn'));
    expect(result.current.session?.token).toBe(saved.token);
  });

  it('ignores an expired or corrupt saved session', async () => {
    mockStore.set('galtonks.session', JSON.stringify({ token: 't', tenantId: 'x', expiresAt: '2000-01-01T00:00:00Z', user: { id: 'u' } }));
    const { result } = await renderHook(useAll, { wrapper: wrapper() });
    await waitFor(() => expect(result.current.status).toBe('signedOut'));
    expect(mockStore.size).toBe(0);

    mockStore.set('galtonks.session', '{not json');
    const second = await renderHook(useAll, { wrapper: wrapper() });
    await waitFor(() => expect(second.result.current.status).toBe('signedOut'));
  });

  it('signs in, stores the token in SecureStore only, then signs out and clears the cache', async () => {
    const queryClient = createQueryClient();
    queryClient.setQueryData(['overview'], { cash: 1 });
    const { result } = await renderHook(useAll, { wrapper: wrapper(queryClient) });
    await waitFor(() => expect(result.current.status).toBe('signedOut'));

    await act(async () => {
      await result.current.signIn.mutateAsync({ email: 'dana@harborpine.example', password: 'pw' });
    });
    expect(result.current.status).toBe('signedIn');
    expect(JSON.parse(mockStore.get('galtonks.session')!).token).toBe(result.current.session?.token);
    expect(mockAsyncStorageSetItem).not.toHaveBeenCalled();

    await act(async () => {
      await result.current.signOut();
    });
    expect(result.current.status).toBe('signedOut');
    expect(mockStore.size).toBe(0);
    expect(queryClient.getQueryData(['overview'])).toBeUndefined();
  });
});

describe('SignInScreen', () => {
  it('signs in with email and password', async () => {
    const { api, queryClient } = await renderWithProviders(<SignInScreen />, { session: null });
    clients.push(queryClient);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Email'), 'dana@harborpine.example');
    await user.type(screen.getByLabelText('Password'), 'secret');
    await user.press(screen.getByRole('button', { name: 'Sign in' }));
    await waitFor(() => expect(mockStore.has('galtonks.session')).toBe(true));
    expect(api.events.some((e) => e.name === 'signed_in')).toBe(true);
  });

  it('disables the button until both fields are filled', async () => {
    const { queryClient } = await renderWithProviders(<SignInScreen />, { session: null });
    clients.push(queryClient);
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeDisabled();
    await fireEvent.changeText(screen.getByLabelText('Email'), 'a@b.example');
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeDisabled();
  });

  it('shows an error when sign-in fails and does not save anything', async () => {
    const { queryClient } = await renderWithProviders(<SignInScreen />, { session: null });
    clients.push(queryClient);
    await fireEvent.changeText(screen.getByLabelText('Email'), 'not-an-email');
    await fireEvent.changeText(screen.getByLabelText('Password'), 'pw');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Check your email and password/);
    expect(mockStore.size).toBe(0);
  });
});
