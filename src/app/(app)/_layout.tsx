import { Stack } from 'expo-router';

import { TenantProvider } from '@/tenant';
import { colors, fonts } from '@/theme';

/** Signed-in area: loads the company config, then shows the tabs and detail screens. */
export default function AppLayout() {
  return (
    <TenantProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.base },
          headerShadowVisible: false,
          headerTintColor: colors.navy,
          headerTitleStyle: { fontFamily: fonts.sansSemiBold },
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.base },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="forecast" options={{ title: 'Cash forecast' }} />
        <Stack.Screen name="saved/[id]" options={{ title: 'Saved idea' }} />
      </Stack>
    </TenantProvider>
  );
}
