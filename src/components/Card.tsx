import { View, type ViewProps } from 'react-native';

import { colors, radii, spacing } from '@/theme';

export type CardProps = ViewProps & {
  /** Navy card for the one hero number on a screen. */
  tone?: 'default' | 'navy';
};

export function Card({ tone = 'default', style, ...rest }: CardProps) {
  return (
    <View
      style={[
        {
          backgroundColor: tone === 'navy' ? colors.navy : colors.card,
          borderRadius: radii.lg,
          borderWidth: tone === 'navy' ? 0 : 1,
          borderColor: colors.hairline,
          padding: spacing.lg,
        },
        style,
      ]}
      {...rest}
    />
  );
}
