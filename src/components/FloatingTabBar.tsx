import Ionicons from '@expo/vector-icons/Ionicons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, MIN_TAP, radii, spacing } from '@/theme';

import { AppText } from './AppText';

/** Height of the floating bar itself, not counting the safe area. */
export const TAB_BAR_HEIGHT = 64;
const TAB_BAR_GAP = spacing.md;

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const ICONS: Record<string, IconName> = {
  index: 'home-outline',
  saved: 'bookmark-outline',
  systems: 'link-outline',
  ask: 'chatbubble-ellipses-outline',
};

/** Space content needs at the bottom so the floating tab bar doesn't cover it. */
export function useTabBarSpace(): number {
  const insets = useSafeAreaInsets();
  return Math.max(insets.bottom, TAB_BAR_GAP) + TAB_BAR_HEIGHT + TAB_BAR_GAP;
}

/** Floating rounded tab bar; the active tab sits in a navy pill. */
export function FloatingTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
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
                borderRadius: radii.pill,
                backgroundColor: focused ? colors.navy : 'transparent',
              }}>
              <Ionicons
                name={ICONS[route.name] ?? 'ellipse-outline'}
                size={20}
                color={focused ? colors.onNavy : colors.textMuted}
              />
              <AppText
                variant="caption"
                onNavy={focused}
                muted={!focused}
                maxFontSizeMultiplier={1.2}
                numberOfLines={1}>
                {label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
