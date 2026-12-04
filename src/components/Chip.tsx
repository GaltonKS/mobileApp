import { Pressable, View, type ViewStyle } from 'react-native';

import { accentColor, colors, MIN_TAP, radii, spacing } from '@/theme';

import { AppText } from './AppText';

export type ChipProps = {
  label: string;
  onPress?: () => void;
  style?: ViewStyle;
};

/** Rounded chip. Tappable when onPress is set (e.g. starter questions). */
export function Chip({ label, onPress, style }: ChipProps) {
  const body = (
    <AppText variant="label" numberOfLines={2}>
      {label}
    </AppText>
  );
  const chipStyle: ViewStyle = {
    minHeight: MIN_TAP,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.hairline,
  };
  if (!onPress) return <View style={[chipStyle, style]}>{body}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [chipStyle, { opacity: pressed ? 0.7 : 1 }, style]}>
      {body}
    </Pressable>
  );
}

/** Company name with its accent dot. Identifies the company instead of its logo. */
export function CompanyChip({ name, accent }: { name: string; accent: string | null }) {
  return (
    <View
      accessibilityLabel={name}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: spacing.sm,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs + 2,
        borderRadius: radii.pill,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.hairline,
      }}>
      <AccentDot color={accent} />
      <AppText variant="label">{name}</AppText>
    </View>
  );
}

export function AccentDot({ color, size = 8 }: { color: string | null; size?: number }) {
  return (
    <View
      testID="accent-dot"
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: accentColor(color) }}
    />
  );
}
