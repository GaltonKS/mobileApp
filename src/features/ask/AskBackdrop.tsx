import { useId, useState } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { colors, spacing } from '@/theme';

/** Full-page cream-to-gold wash behind the Ask screen. */
export function AskBackdrop() {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [size, setSize] = useState({ width: 0, height: 0 });

  return (
    <View
      pointerEvents="none"
      testID="ask-gradient"
      onLayout={(e) => setSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}
      style={{
        position: 'absolute',
        top: -spacing.md,
        left: -spacing.lg,
        right: -spacing.lg,
        bottom: 0,
      }}>
      {size.width > 0 && size.height > 0 ? (
        <Svg width={size.width} height={size.height}>
          <Defs>
            <LinearGradient id={`askBg${id}`} x1="0" y1="0" x2="0.2" y2="1">
              <Stop offset="0" stopColor={colors.base} />
              <Stop offset="0.38" stopColor={colors.base} />
              <Stop offset="0.72" stopColor={colors.gold} stopOpacity="0.38" />
              <Stop offset="1" stopColor={colors.gold} stopOpacity="0.78" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width={size.width} height={size.height} fill={colors.base} />
          <Rect x="0" y="0" width={size.width} height={size.height} fill={`url(#askBg${id})`} />
        </Svg>
      ) : null}
    </View>
  );
}
