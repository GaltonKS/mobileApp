import { ApiError } from '@/api';
import { createMockClient, harbor, mesa } from '@/api/mock';

describe('mock API client', () => {
  test('sign in picks the company from the email', async () => {
    const api = createMockClient({ latencyMs: 0 });
    const dana = await api.signIn('dana@harborpine.example', 'x');
    expect(dana.tenantId).toBe(harbor.config.id);
    const sam = await api.signIn('sam@mesacoffee.example', 'x');
    expect(sam.tenantId).toBe(mesa.config.id);

    api.setSession(sam);
    expect((await api.getTenantConfig()).name).toBe('Mesa Coffee Roasters');
  });

  test('bad sign in throws a plain-language ApiError', async () => {
    const api = createMockClient({ latencyMs: 0 });
    await expect(api.signIn('not-an-email', '')).rejects.toBeInstanceOf(ApiError);
  });

  test('a question job runs, then finishes with a result', async () => {
    const api = createMockClient({ latencyMs: 0, pollsUntilDone: 2 });
    const job = await api.startQuery('Can we hire?');
    expect(job.status).toBe('queued');
    expect((await api.getQueryJob(job.id)).status).toBe('running');
    const done = await api.getQueryJob(job.id);
    expect(done.status).toBe('done');
    expect(done.result?.assumptions.length).toBeGreaterThan(0);
  });

  test('a question with "fail" in it fails, for testing error states', async () => {
    const api = createMockClient({ latencyMs: 0, pollsUntilDone: 1 });
    const job = await api.startQuery('please fail');
    const failed = await api.getQueryJob(job.id);
    expect(failed.status).toBe('failed');
    expect(failed.error).toBeTruthy();
  });

  test('saved ideas are per company and newest first', async () => {
    const api = createMockClient({ latencyMs: 0 });
    const before = await api.listSavedIdeas();
    expect(before.map((i) => i.id)).toEqual(['idea_h1', 'idea_h2']);
    const saved = await api.saveIdea({ question: 'New idea?', result: before[0].result });
    expect(saved.title).toBe('New idea?');
    expect((await api.listSavedIdeas()).length).toBe(3);

    api.setSession({ ...(await api.signIn('sam@mesacoffee.example', 'x')) });
    expect(await api.listSavedIdeas()).toEqual([]);
  });

  test('forecast has points for the whole horizon', async () => {
    const api = createMockClient({ latencyMs: 0 });
    const forecast = await api.getForecast('13w');
    expect(forecast.points).toHaveLength(14);
    expect(forecast.points[0].p10).toBeLessThanOrEqual(forecast.points[0].p50);
  });
});
