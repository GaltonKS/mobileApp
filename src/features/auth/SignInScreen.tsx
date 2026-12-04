import { View } from 'react-native';

import { AppText, Button, LogoMark, Screen } from '@/components';
import { spacing } from '@/theme';

import { useSignIn } from './AuthProvider';

/**
 * Placeholder from Wave 0. Task 1.1 builds the real email and password form.
 * For now it signs in to the first sample company.
 */
export function SignInScreen() {
  const signIn = useSignIn();
  return (
    <Screen testID="sign-in-screen" variant="plain" contentStyle={{ flexGrow: 1, justifyContent: 'center' }}>
      <View style={{ alignItems: 'center', gap: spacing.lg }}>
        <LogoMark width={72} />
        <AppText variant="title">Sign in</AppText>
        <AppText muted>The real sign-in form comes in Task 1.1.</AppText>
      </View>
      <Button
        label="Continue with sample account"
        loading={signIn.isPending}
        onPress={() => signIn.mutate({ email: 'dana@harborpine.example', password: 'sample' })}
      />
    </Screen>
  );
}
