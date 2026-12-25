import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

import { AppText } from './AppText';
import { ExpandingLogo } from './ExpandingLogo';
import { HorizonLine } from './HorizonLine';

/**
 * Full-screen loading state for launch and company setup.
 * Horizon layout adapted from 21st.dev Horizon Page Loader
 * (https://21st.dev/@johnmamanao/components/horizon-page-loader),
 * with the GaltonKS mark expanding in place of the brand wordmark.
 */
export function LoadingScreen({
  label,
  detail,
}: {
  label: string;
  detail?: string;
}) {
  return (
    <SafeAreaView
      testID="loading-screen"
      accessibilityLabel={label}
      style={{ flex: 1, backgroundColor: colors.base }}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.lg }}>
        <ExpandingLogo width={96} />
        <HorizonLine width={220} />
        <View style={{ alignItems: 'center', gap: spacing.sm, maxWidth: 280 }}>
          <AppText variant="heading" style={{ textAlign: 'center' }}>
            {label}
          </AppText>
          {detail ? (
            <AppText muted style={{ textAlign: 'center' }}>
              {detail}
            </AppText>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}
