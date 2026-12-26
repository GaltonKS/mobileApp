import { Pressable, View } from 'react-native';

import { formatValue } from '@/lib/format';
import { MIN_TAP, spacing } from '@/theme';
import type { Metric } from '@/types';

import { AppText } from './AppText';
import { ChangeText } from './ChangeText';

type KpiCardProps = {
  metric: Metric;
  label: string;
  onPress?: () => void;
};

/** Quiet headline metric: label, number, and change, with no matching white card. */
export function KpiCard({ metric, label, onPress }: KpiCardProps) {
  const value = formatValue(metric.value, metric.unit, { compact: true });
  const body = (
    <View style={{ minHeight: MIN_TAP, gap: spacing.xs, paddingVertical: spacing.xs }}>
      <AppText variant="label" muted>
        {label}
      </AppText>
      <AppText variant="numberSmall" adjustsFontSizeToFit numberOfLines={1}>
        {value}
      </AppText>
      {metric.change ? <ChangeText change={metric.change} /> : null}
    </View>
  );

  const tileStyle = { flexBasis: '47%' as const, flexGrow: 1, maxWidth: '48%' as const };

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
