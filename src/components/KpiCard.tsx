import { Pressable, View } from 'react-native';

import { formatValue } from '@/lib/format';
import { colors, MIN_TAP, radii, spacing } from '@/theme';
import type { Metric } from '@/types';

import { AppText } from './AppText';
import { ChangeText } from './ChangeText';
import { Sparkline } from './Sparkline';

type KpiCardProps = {
  metric: Metric;
  label: string;
  series?: number[];
  onPress?: () => void;
};

/** Headline metric tile: label, value, change, and a sparkline when the server sent a series. */
export function KpiCard({ metric, label, series, onPress }: KpiCardProps) {
  const value = formatValue(metric.value, metric.unit, { compact: true });
  const body = (
    <View
      style={{
        minHeight: MIN_TAP,
        gap: spacing.sm,
        padding: spacing.md,
        borderRadius: radii.lg,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.hairline,
      }}>
      <AppText variant="label" muted>
        {label}
      </AppText>
      <View
        style={{
          gap: spacing.sm,
          padding: spacing.md,
          borderRadius: radii.md,
          backgroundColor: colors.base,
        }}>
        <AppText variant="numberSmall" adjustsFontSizeToFit numberOfLines={1}>
          {value}
        </AppText>
        {metric.change ? <ChangeText change={metric.change} /> : null}
        {series && series.length > 1 ? (
          <Sparkline
            values={series}
            color={metric.change?.good === false ? colors.bad : colors.navy}
            height={36}
          />
        ) : null}
      </View>
    </View>
  );

  const tileStyle = { flexBasis: '47%' as const, flexGrow: 1 };

  if (!onPress) {
    return (
      <View testID={`metric-${metric.id}`} style={tileStyle}>
        {body}
      </View>
    );
  }
  return (
    <Pressable
      testID={`metric-${metric.id}`}
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${value}`}
      onPress={onPress}
      style={tileStyle}>
      {body}
    </Pressable>
  );
}
