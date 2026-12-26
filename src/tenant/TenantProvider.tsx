import { createContext, useContext, type PropsWithChildren } from 'react';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTenantConfig } from '@/api';
import { ErrorState, LoadingScreen } from '@/components';
import { colors, spacing } from '@/theme';
import type { TenantConfig } from '@/types';

const TenantContext = createContext<TenantConfig | null>(null);

/**
 * Loads the signed-in company's config and makes it available to every screen
 * inside. Shows loading and error states until the config is ready.
 */
export function TenantProvider({ children }: PropsWithChildren) {
  const { data, isPending, isError, refetch } = useTenantConfig();

  if (isPending) {
    return <LoadingScreen label="Loading your company…" detail="Getting your numbers and settings ready." />;
  }

  if (isError) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.base }}>
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg }}>
          <ErrorState message="We couldn't load your company's settings." onRetry={() => refetch()} />
        </View>
      </SafeAreaView>
    );
  }

  return <TenantContext.Provider value={data}>{children}</TenantContext.Provider>;
}

/** The signed-in company's config. Only usable inside TenantProvider. */
export function useTenant(): TenantConfig {
  const tenant = useContext(TenantContext);
  if (!tenant) throw new Error('useTenant must be used inside TenantProvider');
  return tenant;
}

/** For tests: provide a config directly without loading it. */
export function TestTenantProvider({ config, children }: PropsWithChildren<{ config: TenantConfig }>) {
  return <TenantContext.Provider value={config}>{children}</TenantContext.Provider>;
}

/**
 * The company's word for something, e.g. term("cash", "Cash") -> "Cash in the bank".
 */
export function useTerm(): (key: string, fallback: string) => string {
  const { vocabulary } = useTenant();
  return (key, fallback) => vocabulary[key] ?? fallback;
}

/** Whether a per-company feature flag is on. Missing flags are off. */
export function useFeature(flag: string): boolean {
  return useTenant().features[flag] === true;
}
