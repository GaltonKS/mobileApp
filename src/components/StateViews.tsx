import { View } from 'react-native';

import { spacing } from '@/theme';

import { AppText } from './AppText';
import { Button } from './Button';
import { ExpandingLogo } from './ExpandingLogo';
import { HorizonLine } from './HorizonLine';

/** Loading, error and empty states, so every screen handles them the same way. */

export function LoadingState({
  label = 'Loading…',
  detail,
}: {
  label?: string;
  detail?: string;
}) {
  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="progressbar"
      style={{ paddingVertical: spacing.xxl, alignItems: 'center', gap: spacing.md }}>
      <ExpandingLogo width={56} />
      <HorizonLine width={140} />
      <AppText variant="bodyStrong">{label}</AppText>
      {detail ? (
        <AppText muted style={{ textAlign: 'center' }}>
          {detail}
        </AppText>
      ) : null}
    </View>
  );
}

export function ErrorState({
  message = 'Something went wrong. Check your connection and try again.',
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <View accessibilityRole="alert" style={{ paddingVertical: spacing.xl, gap: spacing.lg }}>
      <AppText>{message}</AppText>
      {onRetry ? <Button label="Try again" variant="secondary" onPress={onRetry} /> : null}
    </View>
  );
}

export function EmptyState({
  title,
  message,
  action,
}: {
  title: string;
  message?: string;
  action?: { label: string; onPress: () => void };
}) {
  return (
    <View style={{ paddingVertical: spacing.xl, gap: spacing.md }}>
      <AppText variant="heading">{title}</AppText>
      {message ? <AppText muted>{message}</AppText> : null}
      {action ? <Button label={action.label} variant="secondary" onPress={action.onPress} /> : null}
    </View>
  );
}
