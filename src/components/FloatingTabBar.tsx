import Ionicons from '@expo/vector-icons/Ionicons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useState, type ComponentProps } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, MIN_TAP, radii, spacing } from '@/theme';

import { AppText } from './AppText';

/** Height of the floating bar itself, not counting the safe area. */
export const TAB_BAR_HEIGHT = 72;
const TAB_BAR_GAP = spacing.md;

type IconName = ComponentProps<typeof Ionicons>['name'];

const ICONS: Record<string, IconName> = {
  index: 'home-outline',
  saved: 'bookmark-outline',
  systems: 'link-outline',
  ask: 'chatbubble-outline',
};

const ICONS_ON: Record<string, IconName> = {
  index: 'home',
  saved: 'bookmark',
  systems: 'link',
  ask: 'chatbubble',
};

/** Space content needs at the bottom so the floating tab bar doesn't cover it. */
export function useTabBarSpace(): number {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom, TAB_BAR_GAP) + TAB_BAR_HEIGHT + TAB_BAR_GAP;
}

/** Floating icon-and-label tab bar. The navy pill slides to the selected tab. */
export function FloatingTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const [barWidth, setBarWidth] = useState(0);
  const [slide] = useState(() => new Animated.Value(state.index));
  const count = state.routes.length;
  const inner = Math.max(barWidth - (spacing.xs + 2) * 2, 0);
  const tabWidth = count > 0 ? inner / count : 0;

  useEffect(() => {
    Animated.spring(slide, {
      toValue: state.index,
      useNativeDriver: true,
      friction: 7,
      tension: 90,
    }).start();
  }, [slide, state.index]);

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: spacing.lg,
        right: spacing.lg,
        bottom: Math.max(insets.bottom, TAB_BAR_GAP),
      }}>
      <View
        accessibilityRole="tablist"
        onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
        style={{
          height: TAB_BAR_HEIGHT,
          flexDirection: 'row',
          alignItems: 'center',
          padding: spacing.xs + 2,
          borderRadius: radii.pill,
          backgroundColor: colors.card,
          borderWidth: 1,
          borderColor: colors.hairline,
          shadowColor: colors.navy,
          shadowOpacity: 0.08,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
          elevation: 6,
        }}>
        {tabWidth > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: spacing.xs + 2,
              bottom: spacing.xs + 2,
              left: spacing.xs + 2,
              width: tabWidth,
              borderRadius: radii.pill,
              backgroundColor: colors.navy,
              transform: [
                {
                  translateX: slide.interpolate({
                    inputRange: state.routes.map((_, i) => i),
                    outputRange: state.routes.map((_, i) => i * tabWidth),
                  }),
                },
              ],
            }}
          />
        ) : null}
        {state.routes.map((route, index) => {
          const focused = index === state.index;
          const { options } = descriptors[route.key];
          const label = options.title ?? route.name;
          const onPress = () => {
            const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) navigateToTab(route.key);
          };
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={label}
              onPress={onPress}
              style={{
                flex: 1,
                height: '100%',
                minHeight: MIN_TAP,
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                zIndex: 1,
              }}>
              <Ionicons
                name={focused ? (ICONS_ON[route.name] ?? 'ellipse') : (ICONS[route.name] ?? 'ellipse-outline')}
                size={22}
                color={focused ? colors.onNavy : colors.textMuted}
              />
              <AppText
                variant="caption"
                numberOfLines={1}
                style={{ color: focused ? colors.onNavy : colors.textMuted }}>
                {label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
