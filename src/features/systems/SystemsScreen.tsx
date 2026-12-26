import Ionicons from '@expo/vector-icons/Ionicons';
import { Link } from 'expo-router';
import { Pressable, View } from 'react-native';

import { useConnections } from '@/api';
import { AppText, Button, Card, EmptyState, ErrorState, LoadingState, Screen } from '@/components';
import { useSignOut } from '@/features/auth';
import { formatRelativeTime } from '@/lib/format';
import { colors, MIN_TAP, spacing } from '@/theme';
import type { Connection, ConnectionStatus } from '@/types';

type StatusLook = {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  color: string;
};

const STATUS: Record<ConnectionStatus, StatusLook> = {
  connected: { label: 'Connected', icon: 'checkmark-circle', color: colors.good },
  syncing: { label: 'Syncing', icon: 'sync', color: colors.textMuted },
  needs_attention: { label: 'Needs attention', icon: 'alert-circle', color: colors.bad },
  not_connected: { label: 'Not connected', icon: 'remove-circle-outline', color: colors.textMuted },
};

const ATTENTION_HELP =
  'To fix this, contact GaltonKS and we will get it reconnected. Until then, your numbers may be out of date.';

function ConnectionRow({ connection }: { connection: Connection }) {
  const look = STATUS[connection.status];
  const lastSync = connection.lastSync
    ? `Last synced ${formatRelativeTime(connection.lastSync)}`
    : 'Not synced yet';
  return (
    <Card
      testID={`connection-${connection.id}`}
      accessibilityLabel={`${connection.name}. ${look.label}. ${lastSync}.`}
      style={{ gap: spacing.sm }}>
      <AppText variant="heading">{connection.name}</AppText>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Ionicons name={look.icon} size={22} color={look.color} accessible={false} />
        <AppText variant="bodyStrong">{look.label}</AppText>
      </View>
      <AppText muted>{lastSync}</AppText>
      {connection.status === 'needs_attention' ? (
        <View style={{ gap: spacing.xs }}>
          {connection.message ? <AppText>{connection.message}</AppText> : null}
          <AppText>{ATTENTION_HELP}</AppText>
        </View>
      ) : null}
    </Card>
  );
}

export function SystemsScreen() {
  const connections = useConnections();
  const signOut = useSignOut();

  return (
    <Screen testID="systems-screen">
      <AppText variant="title">Systems</AppText>
      {connections.isPending ? (
        <LoadingState label="Loading connections…" detail="Checking whether your systems are connected." />
      ) : connections.isError ? (
        <ErrorState onRetry={() => void connections.refetch()} />
      ) : connections.data.length === 0 ? (
        <EmptyState
          title="No systems connected"
          message="Contact GaltonKS to connect your accounting system."
        />
      ) : (
        <View style={{ gap: spacing.md }}>
          {connections.data.map((c) => (
            <ConnectionRow key={c.id} connection={c} />
          ))}
        </View>
      )}
      <View style={{ gap: spacing.sm }}>
        <Link href="/terms" asChild>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Terms and Conditions"
            style={{ minHeight: MIN_TAP, justifyContent: 'center' }}>
            <AppText variant="bodyStrong" style={{ color: colors.navy, textDecorationLine: 'underline' }}>
              Terms and Conditions
            </AppText>
          </Pressable>
        </Link>
        <Link href="/privacy" asChild>
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Privacy Policy"
            style={{ minHeight: MIN_TAP, justifyContent: 'center' }}>
            <AppText variant="bodyStrong" style={{ color: colors.navy, textDecorationLine: 'underline' }}>
              Privacy Policy
            </AppText>
          </Pressable>
        </Link>
      </View>
      <Button label="Sign out" variant="secondary" onPress={() => void signOut()} />
    </Screen>
  );
}
