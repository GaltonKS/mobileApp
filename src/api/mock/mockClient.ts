import type { ApiClient } from '@/api/client';
import { ApiError } from '@/api/errors';
import type { QueryJob, SavedIdea, Session, UsageEvent } from '@/types';

import { companies, harbor, mockForecast, type MockCompany } from './data';

export type MockClientOptions = {
  /** Fake network delay. Use 0 in tests. */
  latencyMs?: number;
  /** How many getQueryJob polls before a job is done. */
  pollsUntilDone?: number;
};

/** Any email works. Emails containing "mesa" sign in to the second sample company. */
export const MOCK_PASSWORD_HINT = 'Any email and password work in the mock.';

export function createMockClient(options: MockClientOptions = {}): ApiClient & {
  events: UsageEvent[];
} {
  const latency = options.latencyMs ?? 350;
  const pollsUntilDone = options.pollsUntilDone ?? 3;

  let company: MockCompany = harbor;
  const jobs = new Map<string, { job: QueryJob; polls: number }>();
  const saved = new Map<string, SavedIdea[]>(companies.map((c) => [c.config.id, [...c.savedIdeas]]));
  const events: UsageEvent[] = [];
  let nextId = 1;

  const clone = <T>(value: T): T =>
    value === undefined ? value : (JSON.parse(JSON.stringify(value)) as T);
  // With no latency, skip setTimeout so tests work under fake timers.
  const wait = <T>(value: T): Promise<T> =>
    latency === 0
      ? Promise.resolve(clone(value))
      : new Promise((resolve) => setTimeout(() => resolve(clone(value)), latency));

  return {
    events,

    setSession(next) {
      company = companies.find((c) => c.config.id === next?.tenantId) ?? harbor;
    },

    async signIn(email, password) {
      if (!email.includes('@') || password.length === 0) {
        await wait(null);
        throw new ApiError('Check your email and password and try again.', 401);
      }
      const match = email.toLowerCase().includes('mesa') ? companies[1] : harbor;
      return wait<Session>({
        token: `mock-token-${match.config.id}`,
        user: { ...match.user, email },
        tenantId: match.config.id,
        expiresAt: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
      });
    },

    async signOut() {
      await wait(null);
    },

    getTenantConfig: () => wait(company.config),
    getOverview: () => wait(company.overview),
    getForecast: (horizon) => wait(mockForecast(company, horizon)),

    async startQuery(question) {
      const job: QueryJob = {
        id: `job_${nextId++}`,
        status: 'queued',
        question,
        createdAt: new Date().toISOString(),
      };
      jobs.set(job.id, { job, polls: 0 });
      return wait(job);
    },

    async getQueryJob(jobId) {
      const entry = jobs.get(jobId);
      if (!entry) {
        await wait(null);
        throw new ApiError('That question could not be found.', 404);
      }
      entry.polls += 1;
      if (entry.polls >= pollsUntilDone) {
        if (/\bfail\b/i.test(entry.job.question)) {
          entry.job = { ...entry.job, status: 'failed', error: 'Galton could not work that out. Try asking another way.' };
        } else {
          const answer = company.answers[(Number(jobId.split('_')[1]) - 1) % company.answers.length];
          entry.job = { ...entry.job, status: 'done', result: answer };
        }
      } else {
        entry.job = { ...entry.job, status: 'running' };
      }
      return wait(entry.job);
    },

    listSavedIdeas: () =>
      wait(
        [...(saved.get(company.config.id) ?? [])].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
      ),

    async getSavedIdea(id) {
      const idea = saved.get(company.config.id)?.find((i) => i.id === id);
      if (!idea) {
        await wait(null);
        throw new ApiError('That saved idea could not be found.', 404);
      }
      return wait(idea);
    },

    async saveIdea(input) {
      const entry = jobs.get(input.jobId);
      if (!entry) {
        await wait(null);
        throw new ApiError('That question could not be found.', 404);
      }
      if (entry.job.status !== 'done' || !entry.job.result) {
        await wait(null);
        throw new ApiError('That answer is not ready to save yet.', 409);
      }
      const idea: SavedIdea = {
        id: `idea_${nextId++}`,
        title: input.title ?? entry.job.question,
        question: entry.job.question,
        createdAt: new Date().toISOString(),
        result: entry.job.result,
      };
      saved.set(company.config.id, [...(saved.get(company.config.id) ?? []), idea]);
      return wait(idea);
    },

    getConnections: () => wait(company.connections),

    async logEvent(event) {
      events.push(event);
    },
  };
}
