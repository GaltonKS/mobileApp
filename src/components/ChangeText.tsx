import { formatChange } from '@/lib/format';
import { colors } from '@/theme';
import type { MetricChange } from '@/types';

import { AppText } from './AppText';

/** A metric change with arrow, words and good/bad color. Never color alone. */
export function ChangeText({ change, onNavy }: { change: MetricChange; onNavy?: boolean }) {
  const { arrow, text, accessibilityLabel } = formatChange(change);
  const color =
    change.direction === 'flat' ? undefined : onNavy ? undefined : change.good ? colors.good : colors.bad;
  return (
    <AppText variant="caption" color={color} onNavy={onNavy} muted={!color} accessibilityLabel={accessibilityLabel}>
      {arrow} {text}
    </AppText>
  );
}
