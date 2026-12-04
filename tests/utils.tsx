/**
 * Shared test helpers. Feature tests should render screens with
 * renderWithProviders so they get a fresh query cache, a zero-latency mock
 * API, and a company config.
 */
import { render } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import { createQueryClient, QueryProvider, setApiClient } from '@/api';
import { createMockClient, harbor, mesa, type MockClientOptions } from '@/api/mock';
import { AuthProvider } from '@/features/auth';
import { TestTenantProvider } from '@/tenant';
import type { Session, TenantConfig } from '@/types';

export { harbor, mesa };

export function sessionFor(company: typeof harbor): Session {
  return {
    token: `mock-token-${company.config.id}`,
    user: company.user,
    tenantId: company.config.id,
    expiresAt: '2099-01-01T00:00:00Z',
  };
}

export type RenderOptions = {
  /** Company config to render with. Defaults to the first sample company. */
  tenant?: TenantConfig;
  /** Session to start with. null = signed out. Defaults to the tenant's sample user. */
  session?: Session | null;
  mock?: MockClientOptions;
};

export async function renderWithProviders(ui: ReactElement, options: RenderOptions = {}) {
  const company = options.tenant?.id === mesa.config.id ? mesa : harbor;
  const tenant = options.tenant ?? company.config;
  const session = options.session === undefined ? sessionFor(company) : options.session;
  const api = createMockClient({ latencyMs: 0, ...options.mock });
  setApiClient(api);
  const queryClient = createQueryClient();
  queryClient.setDefaultOptions({ queries: { retry: false, gcTime: Infinity } });

  const result = await render(
    <QueryProvider client={queryClient}>
      <AuthProvider initialSession={session}>
        <TestTenantProvider config={tenant}>{ui}</TestTenantProvider>
      </AuthProvider>
    </QueryProvider>,
  );
  return { ...result, api, queryClient };
}
