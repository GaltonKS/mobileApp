/**
 * TanStack Query hooks: the only way screens read from or write to the server.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { ForecastHorizon, QueryJob, SaveIdeaInput } from '@/types';

import { getApiClient } from './client';

export const queryKeys = {
  tenantConfig: ['tenantConfig'] as const,
  overview: ['overview'] as const,
  forecast: (horizon: ForecastHorizon) => ['forecast', horizon] as const,
  queryJob: (jobId: string) => ['queryJob', jobId] as const,
  savedIdeas: ['savedIdeas'] as const,
  savedIdea: (id: string) => ['savedIdeas', id] as const,
  connections: ['connections'] as const,
};

/** How often to poll a running question job, and when to give up. */
export const QUERY_JOB_POLL_MS = 1500;
export const QUERY_JOB_TIMEOUT_MS = 2 * 60 * 1000;

export function useTenantConfig(options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: queryKeys.tenantConfig,
    queryFn: () => getApiClient().getTenantConfig(),
    staleTime: 10 * 60 * 1000,
    enabled: options.enabled ?? true,
  });
}

export function useOverview() {
  return useQuery({
    queryKey: queryKeys.overview,
    queryFn: () => getApiClient().getOverview(),
  });
}

export function useForecast(horizon: ForecastHorizon) {
  return useQuery({
    queryKey: queryKeys.forecast(horizon),
    queryFn: () => getApiClient().getForecast(horizon),
  });
}

/** Starts a question. Use the returned job id with useQueryJob. */
export function useStartQuery() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (question: string) => getApiClient().startQuery(question),
    onSuccess: (job) => queryClient.setQueryData(queryKeys.queryJob(job.id), job),
  });
}

const isFinished = (job: QueryJob | undefined) => job?.status === 'done' || job?.status === 'failed';

/** Polls a question job until it is done or failed. Pass null when there's no job. */
export function useQueryJob(jobId: string | null) {
  return useQuery({
    queryKey: queryKeys.queryJob(jobId ?? 'none'),
    queryFn: () => getApiClient().getQueryJob(jobId as string),
    enabled: jobId !== null,
    refetchInterval: (query) => {
      const job = query.state.data;
      if (isFinished(job)) return false;
      if (job && Date.now() - new Date(job.createdAt).getTime() > QUERY_JOB_TIMEOUT_MS) return false;
      return QUERY_JOB_POLL_MS;
    },
    staleTime: (query) => (isFinished(query.state.data) ? Infinity : 0),
  });
}

export function useSavedIdeas() {
  return useQuery({
    queryKey: queryKeys.savedIdeas,
    queryFn: () => getApiClient().listSavedIdeas(),
  });
}

export function useSavedIdea(id: string) {
  return useQuery({
    queryKey: queryKeys.savedIdea(id),
    queryFn: () => getApiClient().getSavedIdea(id),
  });
}

export function useSaveIdea() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: SaveIdeaInput) => getApiClient().saveIdea(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.savedIdeas }),
  });
}

export function useConnections() {
  return useQuery({
    queryKey: queryKeys.connections,
    queryFn: () => getApiClient().getConnections(),
  });
}
