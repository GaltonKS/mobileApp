import { ApiError } from '@/api';
import { createHttpClient, setUnauthorizedHandler } from '@/api/httpClient';

import {
  config,
  connections,
  forecast,
  overview,
  queryJobDone,
  queryJobQueued,
  savedIdea,
  session,
} from './fixtures';

type Call = { url: string; method: string; headers: Record<string, string>; body: unknown };

function jsonResponse(status: number, body: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => (body === null || body === undefined ? '' : JSON.stringify(body)),
  } as Response;
}

function mockFetch(handler: (call: Call) => { status: number; body?: unknown }) {
  const calls: Call[] = [];
  const fetchFn: typeof fetch = async (input, init) => {
    const headers = Object.fromEntries(new Headers(init?.headers).entries());
    const call: Call = {
      url: String(input),
      method: init?.method ?? 'GET',
      headers,
      body: init?.body ? JSON.parse(String(init.body)) : undefined,
    };
    calls.push(call);
    const result = handler(call);
    return jsonResponse(result.status, result.body ?? null);
  };
  return { fetchFn, calls };
}

function signedInClient(handler: (call: Call) => { status: number; body?: unknown }) {
  const { fetchFn, calls } = mockFetch(handler);
  const api = createHttpClient({ baseUrl: 'https://api.example', fetchFn });
  api.setSession(session);
  return { api, calls };
}

afterEach(() => {
  setUnauthorizedHandler(null);
});

test('sign-in posts email and password and returns a session', async () => {
  const { fetchFn, calls } = mockFetch(() => ({ status: 200, body: session }));
  const api = createHttpClient({ baseUrl: 'https://api.example/', fetchFn });
  await expect(api.signIn('dana@harborpine.example', 'secret')).resolves.toEqual(session);
  expect(calls[0]).toMatchObject({
    url: 'https://api.example/auth/sign-in',
    method: 'POST',
    body: { email: 'dana@harborpine.example', password: 'secret' },
  });
  expect(calls[0].headers.authorization).toBeUndefined();
});

test('a wrong password shows the server detail and does not sign anyone out', async () => {
  const onUnauthorized = jest.fn();
  setUnauthorizedHandler(onUnauthorized);
  const { fetchFn } = mockFetch(() => ({
    status: 401,
    body: { detail: 'Check your email and password and try again.' },
  }));
  const api = createHttpClient({ baseUrl: 'https://api.example', fetchFn });
  await expect(api.signIn('dana@harborpine.example', 'nope')).rejects.toMatchObject({
    message: 'Check your email and password and try again.',
    status: 401,
  });
  expect(onUnauthorized).not.toHaveBeenCalled();
});

test('authenticated calls send the bearer token and hit the tenant paths', async () => {
  const { api, calls } = signedInClient((call) => {
    if (call.url.endsWith('/config')) return { status: 200, body: config };
    if (call.url.endsWith('/overview')) return { status: 200, body: overview };
    if (call.url.includes('/cash-forecast')) return { status: 200, body: forecast };
    if (call.method === 'POST' && call.url.endsWith('/questions')) return { status: 202, body: queryJobQueued };
    if (call.url.includes('/questions/')) return { status: 200, body: queryJobDone };
    if (call.method === 'GET' && call.url.endsWith('/saved-ideas')) return { status: 200, body: [savedIdea] };
    if (call.url.includes('/saved-ideas/')) return { status: 200, body: savedIdea };
    if (call.method === 'POST' && call.url.endsWith('/saved-ideas')) return { status: 201, body: savedIdea };
    if (call.url.endsWith('/connections')) return { status: 200, body: connections };
    if (call.url.endsWith('/usage-events') || call.url.endsWith('/auth/sign-out')) return { status: 204 };
    return { status: 500, body: { detail: 'unexpected' } };
  });

  await expect(api.getTenantConfig()).resolves.toEqual(config);
  await expect(api.getOverview()).resolves.toMatchObject({ cash: { horizonLabel: 'in 3 months' } });
  await expect(api.getForecast('3m')).resolves.toMatchObject({ horizon: '3m' });
  await expect(api.startQuery(queryJobQueued.question)).resolves.toMatchObject({ status: 'queued' });
  await expect(api.getQueryJob('job_1')).resolves.toMatchObject({ status: 'done' });
  await expect(api.listSavedIdeas()).resolves.toHaveLength(1);
  await expect(api.getSavedIdea('idea_1')).resolves.toMatchObject({ id: 'idea_1' });
  await expect(api.saveIdea({ jobId: 'job_1' })).resolves.toMatchObject({ id: 'idea_1' });
  await expect(api.getConnections()).resolves.toEqual(connections);
  await api.logEvent({ name: 'app_opened', at: '2026-12-04T17:00:00Z' });
  await api.signOut();

  expect(calls.every((c) => c.headers.authorization === 'Bearer fes_test_token')).toBe(true);
  expect(calls.map((c) => `${c.method} ${c.url.replace('https://api.example', '')}`)).toEqual([
    'GET /tenants/tenant_harbor/config',
    'GET /tenants/tenant_harbor/overview',
    'GET /tenants/tenant_harbor/cash-forecast?horizon=3m',
    'POST /tenants/tenant_harbor/questions',
    'GET /tenants/tenant_harbor/questions/job_1',
    'GET /tenants/tenant_harbor/saved-ideas',
    'GET /tenants/tenant_harbor/saved-ideas/idea_1',
    'POST /tenants/tenant_harbor/saved-ideas',
    'GET /tenants/tenant_harbor/connections',
    'POST /tenants/tenant_harbor/usage-events',
    'POST /auth/sign-out',
  ]);
});

test('a 401 on an authenticated call signs the user out', async () => {
  const onUnauthorized = jest.fn();
  setUnauthorizedHandler(onUnauthorized);
  const { api } = signedInClient(() => ({ status: 401, body: { detail: 'Please sign in again.' } }));
  await expect(api.getOverview()).rejects.toBeInstanceOf(ApiError);
  expect(onUnauthorized).toHaveBeenCalledTimes(1);
});

test('error responses surface the server detail', async () => {
  const { api } = signedInClient(() => ({
    status: 409,
    body: { detail: 'Your forecast is still being prepared.' },
  }));
  await expect(api.getForecast('3m')).rejects.toMatchObject({
    message: 'Your forecast is still being prepared.',
    status: 409,
  });
});

test('a response that does not match the types is an error, not a crash', async () => {
  const { api } = signedInClient(() => ({ status: 200, body: { today: 'lots' } }));
  await expect(api.getOverview()).rejects.toMatchObject({
    message: "The server sent data the app couldn't read. Try again.",
  });
});
