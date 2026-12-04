import { ActivityIndicator, Pressable, type PressableProps, View } from 'react-native';

import { colors, MIN_TAP, radii, spacing } from '@/theme';

import { AppText } from './AppText';

export type ButtonProps = Omit<PressableProps, 'children'> & {
  label: string;
  /** Primary is navy. Use one primary button per screen. */
  variant?: 'primary' | 'secondary';
  loading?: boolean;
  icon?: React.ReactNode;
};

export function Button({ label, variant = 'primary', loading, disabled, icon, style, ...rest }: ButtonProps) {
  const primary = variant === 'primary';
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      disabled={isDisabled}
      style={(state) => [
        {
          minHeight: MIN_TAP + 4,
          borderRadius: radii.pill,
          paddingHorizontal: spacing.xl,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: primary ? colors.navy : colors.card,
          borderWidth: primary ? 0 : 1,
          borderColor: colors.hairline,
          opacity: isDisabled ? 0.5 : state.pressed ? 0.85 : 1,
        },
        typeof style === 'function' ? style(state) : style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={primary ? colors.onNavy : colors.navy} />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          {icon}
          <AppText variant="bodyStrong" onNavy={primary}>
            {label}
          </AppText>
        </View>
      )}
    </Pressable>
  );
}
