import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { useSession } from '@/features/auth';
import { useTenant } from '@/tenant';
import { colors, MIN_TAP, radii, spacing } from '@/theme';

import { AppText } from './AppText';
import { AccentDot } from './Chip';
import { LogoMark } from './LogoMark';

/** Shared top bar: GaltonKS mark, company chip, account initial. */
export function AppHeader({ showLogo = true }: { showLogo?: boolean }) {
  const tenant = useTenant();
  const session = useSession();
  const initial = session?.user.firstName?.trim().charAt(0).toUpperCase() || '·';

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
      {showLogo ? <LogoMark width={32} /> : <View style={{ width: 32 }} />}
      <View
        accessibilityLabel={tenant.name}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.sm,
          height: 40,
          paddingHorizontal: spacing.md,
          borderRadius: radii.pill,
          backgroundColor: colors.navyWash,
          maxWidth: '62%',
        }}>
        <AccentDot color={tenant.accentColor} />
        <AppText variant="label" numberOfLines={1} style={{ color: colors.navy, flexShrink: 1 }}>
          {tenant.name}
        </AppText>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Account"
        onPress={() => router.navigate('/systems')}
        style={{
          width: MIN_TAP,
          height: MIN_TAP,
          borderRadius: MIN_TAP / 2,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.navy,
        }}>
        <AppText variant="label" onNavy>
          {initial}
        </AppText>
      </Pressable>
    </View>
  );
}
