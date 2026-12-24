import type {
  Connection,
  Forecast,
  ForecastHorizon,
  Overview,
  QueryJob,
  SavedIdea,
  SaveIdeaInput,
  Session,
  TenantConfig,
  UsageEvent,
} from '@/types';

import { apiBaseUrl, shouldUseMock } from './config';
import { createHttpClient } from './httpClient';
import { createMockClient } from './mock/mockClient';

export { ApiError } from './errors';

/**
 * Everything the app can ask the server for. Screens never call this directly;
 * they use the hooks in `src/api/hooks.ts`.
 */
export interface ApiClient {
  /** Called by auth when the session changes, so requests carry the token. */
  setSession(session: Session | null): void;

  signIn(email: string, password: string): Promise<Session>;
  signOut(): Promise<void>;

  getTenantConfig(): Promise<TenantConfig>;
  getOverview(): Promise<Overview>;
  getForecast(horizon: ForecastHorizon): Promise<Forecast>;

  /** Starts an async question job. Poll it with getQueryJob. */
  startQuery(question: string): Promise<QueryJob>;
  getQueryJob(jobId: string): Promise<QueryJob>;

  listSavedIdeas(): Promise<SavedIdea[]>;
  getSavedIdea(id: string): Promise<SavedIdea>;
  saveIdea(input: SaveIdeaInput): Promise<SavedIdea>;

  getConnections(): Promise<Connection[]>;

  logEvent(event: UsageEvent): Promise<void>;
}

export function createDefaultClient(): ApiClient {
  if (shouldUseMock()) return createMockClient();
  return createHttpClient({ baseUrl: apiBaseUrl()! });
}

let client: ApiClient = createDefaultClient();

/** The client the app uses. Mock unless EXPO_PUBLIC_API_URL (or extra.apiUrl) is set. */
export function getApiClient(): ApiClient {
  return client;
}

/** For tests and demos: swap the client. */
export function setApiClient(next: ApiClient): void {
  client = next;
}
