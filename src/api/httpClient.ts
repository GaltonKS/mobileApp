import type {
  ForecastHorizon,
  SaveIdeaInput,
  Session,
  UsageEvent,
} from '@/types';

import type { ApiClient } from './client';
import { ApiError } from './errors';
import {
  detailFromBody,
  parseConnections,
  parseForecast,
  parseOverview,
  parseQueryJob,
  parseSavedIdea,
  parseSavedIdeas,
  parseSession,
  parseTenantConfig,
} from './validate';

export type HttpClientOptions = {
  baseUrl: string;
  fetchFn?: typeof fetch;
};

type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;

/** Auth registers here so a 401 can sign the user out without the API importing features. */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

const FALLBACK_ERROR = 'Something went wrong. Please try again.';
const SIGN_IN_AGAIN = 'Please sign in again.';

export function createHttpClient(options: HttpClientOptions): ApiClient {
  const baseUrl = options.baseUrl.replace(/\/$/, '');
  const fetchFn = options.fetchFn ?? fetch;
  let session: Session | null = null;

  async function readBody(res: Response): Promise<unknown> {
    if (res.status === 204) return null;
    const text = await res.text();
    if (!text) return null;
    try {
      return JSON.parse(text) as unknown;
    } catch {
      throw new ApiError(FALLBACK_ERROR, res.status);
    }
  }

  async function request(
    method: string,
    path: string,
    init: { body?: unknown; auth?: boolean; allowUnauthorized?: boolean } = {},
  ): Promise<unknown> {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (init.body !== undefined) headers['Content-Type'] = 'application/json';
    if (init.auth !== false && session) headers.Authorization = `Bearer ${session.token}`;

    let res: Response;
    try {
      res = await fetchFn(`${baseUrl}${path}`, {
        method,
        headers,
        body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      });
    } catch {
      throw new ApiError("We couldn't reach the server. Check your connection and try again.");
    }

    const payload = await readBody(res);
    if (res.status === 401 && init.auth !== false && !init.allowUnauthorized) {
      session = null;
      unauthorizedHandler?.();
      throw new ApiError(detailFromBody(payload) ?? SIGN_IN_AGAIN, 401);
    }
    if (!res.ok) {
      throw new ApiError(detailFromBody(payload) ?? FALLBACK_ERROR, res.status);
    }
    return payload;
  }

  function tenantPath(suffix: string): string {
    if (!session) throw new ApiError(SIGN_IN_AGAIN, 401);
    return `/tenants/${session.tenantId}${suffix}`;
  }

  return {
    setSession(next) {
      session = next;
    },

    async signIn(email, password) {
      const body = await request('POST', '/auth/sign-in', {
        body: { email, password },
        auth: false,
        allowUnauthorized: true,
      });
      return parseSession(body);
    },

    async signOut() {
      await request('POST', '/auth/sign-out');
    },

    async getTenantConfig() {
      return parseTenantConfig(await request('GET', tenantPath('/config')));
    },

    async getOverview() {
      return parseOverview(await request('GET', tenantPath('/overview')));
    },

    async getForecast(horizon: ForecastHorizon) {
      return parseForecast(await request('GET', tenantPath(`/cash-forecast?horizon=${horizon}`)));
    },

    async startQuery(question) {
      return parseQueryJob(await request('POST', tenantPath('/questions'), { body: { question } }));
    },

    async getQueryJob(jobId) {
      return parseQueryJob(await request('GET', tenantPath(`/questions/${jobId}`)));
    },

    async listSavedIdeas() {
      return parseSavedIdeas(await request('GET', tenantPath('/saved-ideas')));
    },

    async getSavedIdea(id) {
      return parseSavedIdea(await request('GET', tenantPath(`/saved-ideas/${id}`)));
    },

    async saveIdea(input: SaveIdeaInput) {
      return parseSavedIdea(await request('POST', tenantPath('/saved-ideas'), { body: input }));
    },

    async getConnections() {
      return parseConnections(await request('GET', tenantPath('/connections')));
    },

    async logEvent(event: UsageEvent) {
      await request('POST', tenantPath('/usage-events'), { body: event });
    },
  };
}
