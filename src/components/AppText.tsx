import { Text, type TextProps } from 'react-native';

import { colors, type as typeScale, type TypeVariant } from '@/theme';

export type AppTextProps = TextProps & {
  variant?: TypeVariant;
  color?: string;
  /** Muted text color for the background it sits on. */
  muted?: boolean;
  /** Text on a navy background. */
  onNavy?: boolean;
};

/**
 * All text in the app. Scales with the phone's text size setting; big numbers
 * cap at 1.6x so they still fit.
 */
export function AppText({ variant = 'body', color, muted, onNavy, style, ...rest }: AppTextProps) {
  const base = onNavy
    ? muted
      ? colors.onNavyMuted
      : colors.onNavy
    : muted
      ? colors.textMuted
      : colors.text;
  const isNumber = variant === 'number' || variant === 'numberSmall';
  return (
    <Text
      maxFontSizeMultiplier={isNumber ? 1.6 : undefined}
      style={[typeScale[variant], { color: color ?? base }, style]}
      {...rest}
    />
  );
}
