import { View } from 'react-native';

import { formatValue } from '@/lib/format';
import { colors, radii, spacing } from '@/theme';
import type { Range } from '@/types';

import { AppText } from './AppText';

export type RangeBarProps = {
  range: Range;
  /** Plain words for what the range measures, e.g. "Cash at end of March". */
  label?: string;
  onNavy?: boolean;
};

/**
 * One-line likely range: a band from P10 to P90 with a marker at P50 (most likely),
 * and the three values in words underneath. Positions are layout only.
 */
export function RangeBar({ range, label, onNavy }: RangeBarProps) {
  const span = range.p90 - range.p10;
  const markerPct = span > 0 ? Math.min(100, Math.max(0, ((range.p50 - range.p10) / span) * 100)) : 50;
  const low = formatValue(range.p10, range.unit, { compact: true });
  const mid = formatValue(range.p50, range.unit, { compact: true });
  const high = formatValue(range.p90, range.unit, { compact: true });
  const track = onNavy ? 'rgba(245, 239, 228, 0.25)' : colors.hairline;
  const marker = onNavy ? colors.onNavy : colors.navy;

  return (
    <View
      accessible
      accessibilityLabel={`${label ? `${label}: ` : ''}most likely ${mid}, likely range ${low} to ${high}`}
      style={{ gap: spacing.sm }}>
      {label ? (
        <AppText variant="label" onNavy={onNavy} muted>
          {label}
        </AppText>
      ) : null}
      <View style={{ height: 12, justifyContent: 'center' }}>
        <View style={{ height: 8, borderRadius: radii.pill, backgroundColor: track }} />
        <View
          testID="range-marker"
          style={{
            position: 'absolute',
            left: `${markerPct}%`,
            width: 4,
            height: 16,
            marginLeft: -2,
            borderRadius: 2,
            backgroundColor: marker,
          }}
        />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <AppText variant="caption" onNavy={onNavy} muted>
          {low}
        </AppText>
        <AppText variant="caption" onNavy={onNavy}>
          Most likely {mid}
        </AppText>
        <AppText variant="caption" onNavy={onNavy} muted>
          {high}
        </AppText>
      </View>
    </View>
  );
}
