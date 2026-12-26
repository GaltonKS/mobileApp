import { useEffect, useMemo, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';

import { LogoMark } from './LogoMark';

/**
 * GaltonKS mark that grows into place, then breathes while loading continues.
 */
export function ExpandingLogo({ width = 88 }: { width?: number }) {
  const [progress] = useState(() => new Animated.Value(0));
  const [breathe] = useState(() => new Animated.Value(0));
  const [reduceMotion, setReduceMotion] = useState(false);

  const enterScale = useMemo(
    () => progress.interpolate({ inputRange: [0, 1], outputRange: [0.28, 1] }),
    [progress],
  );
  const breatheScale = useMemo(
    () => breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.06] }),
    [breathe],
  );
  const opacity = useMemo(
    () => progress.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
    [progress],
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
      progress.setValue(1);
      breathe.setValue(0);
      return;
    }

    progress.setValue(0);
    const enter = Animated.timing(progress, {
      toValue: 1,
      duration: 780,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, {
          toValue: 1,
          duration: 1100,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(breathe, {
          toValue: 0,
          duration: 1100,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );

    enter.start(({ finished }) => {
      if (finished) pulse.start();
    });

    return () => {
      enter.stop();
      pulse.stop();
    };
  }, [breathe, progress, reduceMotion]);

  return (
    <View style={{ width, height: (width * 44) / 56, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={{ opacity, transform: [{ scale: enterScale }, { scale: breatheScale }] }}>
        <LogoMark width={width} />
      </Animated.View>
    </View>
  );
}
