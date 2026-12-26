import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText, Button, LogoMark, Screen } from '@/components';
import { colors, MIN_TAP, radii, spacing } from '@/theme';

import { useAcceptLegal } from './LegalConsentProvider';

function ConsentCheck({
  checked,
  label,
  onToggle,
  testID,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
  testID: string;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      onPress={onToggle}
      style={{
        minHeight: MIN_TAP,
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: spacing.md,
        paddingVertical: spacing.sm,
      }}>
      <View
        style={{
          width: 24,
          height: 24,
          marginTop: 2,
          borderRadius: radii.sm,
          borderWidth: 2,
          borderColor: checked ? colors.navy : colors.hairline,
          backgroundColor: checked ? colors.navy : colors.card,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        {checked ? (
          <AppText variant="label" onNavy>
            ✓
          </AppText>
        ) : null}
      </View>
      <AppText style={{ flex: 1 }}>{label}</AppText>
    </Pressable>
  );
}

/** Required before sign-in or the rest of the app. Both documents must be accepted. */
export function ConsentScreen() {
  const accept = useAcceptLegal();
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [saving, setSaving] = useState(false);
  const canContinue = terms && privacy;

  const submit = async () => {
    if (!canContinue || saving) return;
    setSaving(true);
    try {
      await accept();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen testID="legal-consent-screen" variant="plain" contentStyle={{ flexGrow: 1, justifyContent: 'center' }}>
      <View style={{ alignItems: 'center', gap: spacing.lg }}>
        <LogoMark width={72} />
        <AppText variant="title">Before you continue</AppText>
        <AppText muted style={{ textAlign: 'center' }}>
          Please read and accept the Terms and Conditions and the Privacy Policy. You need both to use the app.
        </AppText>
      </View>

      <View style={{ gap: spacing.sm }}>
        <ConsentCheck
          testID="accept-terms"
          checked={terms}
          label="I agree to the Terms and Conditions"
          onToggle={() => setTerms((v) => !v)}
        />
        <Link href="/terms" asChild>
          <Pressable accessibilityRole="link" accessibilityLabel="Read the Terms and Conditions" style={{ minHeight: MIN_TAP, justifyContent: 'center' }}>
            <AppText variant="bodyStrong" style={{ color: colors.navy, textDecorationLine: 'underline' }}>
              Read the Terms and Conditions
            </AppText>
          </Pressable>
        </Link>
        <ConsentCheck
          testID="accept-privacy"
          checked={privacy}
          label="I have read the Privacy Policy"
          onToggle={() => setPrivacy((v) => !v)}
        />
        <Link href="/privacy" asChild>
          <Pressable accessibilityRole="link" accessibilityLabel="Read the Privacy Policy" style={{ minHeight: MIN_TAP, justifyContent: 'center' }}>
            <AppText variant="bodyStrong" style={{ color: colors.navy, textDecorationLine: 'underline' }}>
              Read the Privacy Policy
            </AppText>
          </Pressable>
        </Link>
      </View>

      <Button
        label="Agree and continue"
        loading={saving}
        disabled={!canContinue}
        onPress={() => void submit()}
      />
    </Screen>
  );
}
