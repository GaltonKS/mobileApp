import { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';

import { colors } from '@/theme';

/**
 * Thin horizon with a traveling gold light.
 * Structure adapted from the 21st.dev Horizon Page Loader preview
 * (https://21st.dev/@johnmamanao/components/horizon-page-loader).
 */
export function HorizonLine({ width = 220 }: { width?: number }) {
  const [travel] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState(false);
  const bead = 10;
  const translateX = useMemo(
    () => travel.interpolate({ inputRange: [0, 1], outputRange: [0, Math.max(0, width - bead)] }),
    [travel, width],
  );

  useEffect(() => {
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (!cancelled) setReduceMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      cancelled = true;
      sub.remove();
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      travel.setValue(0.5);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(travel, {
          toValue: 1,
          duration: 1600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(travel, {
          toValue: 0,
          duration: 1600,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [reduceMotion, travel]);

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width, height: 18, justifyContent: 'center' }}>
      <View style={{ height: 1, backgroundColor: colors.hairline, width: '100%' }} />
      <Animated.View
        style={{
          position: 'absolute',
          width: bead,
          height: bead,
          borderRadius: bead / 2,
          backgroundColor: colors.gold,
          transform: [{ translateX }],
        }}
      />
    </View>
  );
}
