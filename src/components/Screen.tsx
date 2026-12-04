import type { PropsWithChildren } from 'react';
import { RefreshControl, ScrollView, View, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

import { useTabBarSpace } from './FloatingTabBar';

export type ScreenProps = PropsWithChildren<{
  /** Scrolls by default. Set false for screens that manage their own layout (e.g. Ask). */
  scroll?: boolean;
  /**
   * tab: a tab screen; leaves room for the floating tab bar (default).
   * detail: pushed above the tabs with a header; no top safe area or tab bar space.
   * plain: full screen with no tab bar (e.g. sign-in).
   */
  variant?: 'tab' | 'detail' | 'plain';
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: ViewStyle;
  testID?: string;
}>;

/** Page wrapper: off-white background, safe area, padding, optional pull to refresh. */
export function Screen({
  children,
  scroll = true,
  variant = 'tab',
  refreshing = false,
  onRefresh,
  contentStyle,
  testID,
}: ScreenProps) {
  const bottomSpace = useTabBarSpace();
  const padding: ViewStyle = {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: variant === 'tab' ? bottomSpace : spacing.xl,
    gap: spacing.lg,
  };
  return (
    <SafeAreaView edges={variant === 'detail' ? ['left', 'right'] : ['top', 'left', 'right']} style={{ flex: 1, backgroundColor: colors.base }} testID={testID}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[padding, contentStyle]}
          refreshControl={
            onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.navy} /> : undefined
          }>
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, padding, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}
