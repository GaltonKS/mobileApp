import { Link } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, TextInput, View } from 'react-native';

import { AppText, Button, LogoMark, Screen } from '@/components';
import { colors, fonts, MIN_TAP, radii, spacing } from '@/theme';

import { useSignIn } from './AuthProvider';

const inputStyle = {
  minHeight: MIN_TAP + 4,
  borderRadius: radii.md,
  borderWidth: 1,
  borderColor: colors.hairline,
  backgroundColor: colors.card,
  paddingHorizontal: spacing.lg,
  fontFamily: fonts.sans,
  fontSize: 16,
  color: colors.text,
} as const;

/** Email and password sign-in. */
export function SignInScreen() {
  const signIn = useSignIn();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const canSubmit = email.trim().length > 0 && password.length > 0;
  const submit = () => {
    if (!canSubmit || signIn.isPending) return;
    signIn.mutate({ email: email.trim(), password });
  };

  return (
    <Screen testID="sign-in-screen" variant="plain" contentStyle={{ flexGrow: 1, justifyContent: 'center' }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ gap: spacing.xl }}>
        <View style={{ alignItems: 'center', gap: spacing.lg }}>
          <LogoMark width={72} />
          <AppText variant="title">Sign in</AppText>
        </View>

        <View style={{ gap: spacing.lg }}>
          <View style={{ gap: spacing.xs }}>
            <AppText variant="label" muted>
              Email
            </AppText>
            <TextInput
              testID="sign-in-email"
              accessibilityLabel="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              style={inputStyle}
            />
          </View>
          <View style={{ gap: spacing.xs }}>
            <AppText variant="label" muted>
              Password
            </AppText>
            <TextInput
              ref={passwordRef}
              testID="sign-in-password"
              accessibilityLabel="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={submit}
              style={inputStyle}
            />
          </View>
        </View>

        {signIn.isError ? (
          <AppText accessibilityRole="alert" color={colors.bad}>
            {signIn.error instanceof Error && signIn.error.message
              ? signIn.error.message
              : 'We couldn’t sign you in. Please try again.'}
          </AppText>
        ) : null}

        <Button label="Sign in" loading={signIn.isPending} disabled={!canSubmit} onPress={submit} />

        <View style={{ flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: spacing.md }}>
          <Link href="/terms" asChild>
            <Pressable accessibilityRole="link" accessibilityLabel="Terms and Conditions" style={{ minHeight: MIN_TAP, justifyContent: 'center' }}>
              <AppText variant="label" style={{ color: colors.navy, textDecorationLine: 'underline' }}>
                Terms and Conditions
              </AppText>
            </Pressable>
          </Link>
          <Link href="/privacy" asChild>
            <Pressable accessibilityRole="link" accessibilityLabel="Privacy Policy" style={{ minHeight: MIN_TAP, justifyContent: 'center' }}>
              <AppText variant="label" style={{ color: colors.navy, textDecorationLine: 'underline' }}>
                Privacy Policy
              </AppText>
            </Pressable>
          </Link>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
