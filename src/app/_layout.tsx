import { IBMPlexSans_400Regular, IBMPlexSans_500Medium, IBMPlexSans_600SemiBold } from '@expo-google-fonts/ibm-plex-sans';
import { Newsreader_500Medium, Newsreader_600SemiBold } from '@expo-google-fonts/newsreader';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { QueryProvider } from '@/api';
import { LoadingScreen } from '@/components';
import { AuthProvider, useAuthStatus } from '@/features/auth';
import { LegalConsentProvider, useLegalConsentStatus } from '@/features/legal';
import { colors, fonts } from '@/theme';

SplashScreen.preventAutoHideAsync();

/**
 * Root layout. Users must accept the Terms and Privacy Policy before sign-in
 * or the rest of the app. Signed-out users can only reach sign-in.
 */
export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Newsreader_500Medium,
    Newsreader_600SemiBold,
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
    IBMPlexSans_600SemiBold,
  });

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <QueryProvider>
        <LegalConsentProvider>
          <AuthProvider>
            <StatusBar style="dark" />
            <RootNavigator />
          </AuthProvider>
        </LegalConsentProvider>
      </QueryProvider>
    </SafeAreaProvider>
  );
}

function RootNavigator() {
  const authStatus = useAuthStatus();
  const consentStatus = useLegalConsentStatus();
  const restoring = authStatus === 'restoring' || consentStatus === 'restoring';

  useEffect(() => {
    if (!restoring) SplashScreen.hideAsync();
  }, [restoring]);

  if (restoring) {
    return <LoadingScreen label="Opening GaltonKS…" detail="Checking your sign-in and agreements." />;
  }

  const accepted = consentStatus === 'accepted';

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.base },
        headerStyle: { backgroundColor: colors.base },
        headerShadowVisible: false,
        headerTintColor: colors.navy,
        headerTitleStyle: { fontFamily: fonts.sansSemiBold },
        headerBackButtonDisplayMode: 'minimal',
      }}>
      <Stack.Protected
        guard={!accepted}
        redirectTo={authStatus === 'signedIn' ? '/' : '/sign-in'}>
        <Stack.Screen name="legal-consent" />
      </Stack.Protected>
      <Stack.Protected
        guard={accepted && authStatus === 'signedIn'}
        redirectTo={accepted ? '/sign-in' : '/legal-consent'}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected
        guard={accepted && authStatus === 'signedOut'}
        redirectTo={accepted ? '/' : '/legal-consent'}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
      <Stack.Screen
        name="privacy"
        options={{ headerShown: true, title: 'Privacy Policy', presentation: 'card' }}
      />
      <Stack.Screen
        name="terms"
        options={{ headerShown: true, title: 'Terms and Conditions', presentation: 'card' }}
      />
    </Stack>
  );
}
