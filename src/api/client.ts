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

let client: ApiClient = createMockClient();

/** The client the app uses. Task 2.2 switches this to the real API. */
export function getApiClient(): ApiClient {
  return client;
}

/** For tests and demos: swap the client. */
export function setApiClient(next: ApiClient): void {
  client = next;
}
