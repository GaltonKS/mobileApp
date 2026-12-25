import { useEffect, useState } from 'react';
import { Animated, Pressable, ScrollView, View } from 'react-native';

import { colors, MIN_TAP, radii, spacing } from '@/theme';

import { AppText } from './AppText';

type SlidingPillsProps = {
  items: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
  /** Navy track for the hero card; light track elsewhere. */
  tone?: 'navy' | 'light';
};

type PillBox = { x: number; width: number };

/** Horizontal category pills with a sliding selected thumb, like a Claude-style switch. */
export function SlidingPills({ items, value, onChange, tone = 'navy' }: SlidingPillsProps) {
  const index = Math.max(
    0,
    items.findIndex((item) => item.id === value),
  );
  const [boxes, setBoxes] = useState<PillBox[]>([]);
  const [left] = useState(() => new Animated.Value(0));
  const [width] = useState(() => new Animated.Value(0));
  const ready = boxes.length === items.length && boxes.every((box) => box.width > 0);

  useEffect(() => {
    const box = boxes[index];
    if (!box) return;
    Animated.parallel([
      Animated.spring(left, { toValue: box.x, useNativeDriver: false, friction: 8, tension: 80 }),
      Animated.spring(width, { toValue: box.width, useNativeDriver: false, friction: 8, tension: 80 }),
    ]).start();
  }, [boxes, index, left, width]);

  const onNavy = tone === 'navy';
  const selectedBg = onNavy ? colors.onNavy : colors.navy;
  const selectedFg = onNavy ? colors.navy : colors.onNavy;
  const idleFg = onNavy ? colors.onNavyMuted : colors.textMuted;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
      <View
        accessibilityRole="tablist"
        style={{
          flexDirection: 'row',
          minWidth: '100%',
          padding: spacing.xs,
          borderRadius: radii.pill,
          backgroundColor: onNavy ? colors.onNavyWash : colors.base,
        }}>
        {ready ? (
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: spacing.xs,
              bottom: spacing.xs,
              left,
              width,
              borderRadius: radii.pill,
              backgroundColor: selectedBg,
            }}
          />
        ) : null}
        {items.map((item, i) => {
          const selected = item.id === value;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              onPress={() => onChange(item.id)}
              onLayout={(e) => {
                const { x, width: w } = e.nativeEvent.layout;
                setBoxes((prev) => {
                  const next = prev.slice();
                  next[i] = { x, width: w };
                  return next;
                });
              }}
              style={{
                minHeight: MIN_TAP,
                paddingHorizontal: spacing.md,
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1,
              }}>
              <AppText variant="label" style={{ color: selected ? selectedFg : idleFg }} numberOfLines={1}>
                {item.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}
