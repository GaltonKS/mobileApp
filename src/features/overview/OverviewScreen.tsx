import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { logEvent, useOverview } from '@/api';
import {
  AppText,
  Card,
  ChangeText,
  CompanyChip,
  EmptyState,
  ErrorState,
  LoadingState,
  RangeBar,
  Screen,
} from '@/components';
import { useSession } from '@/features/auth';
import { formatRelativeTime, formatValue } from '@/lib/format';
import { useTenant, useTerm } from '@/tenant';
import { colors, MIN_TAP, radii, spacing } from '@/theme';
import type { Metric, NextStep, NextStepAction } from '@/types';

const MAX_HEADLINE_METRICS = 4;

export function OverviewScreen() {
  const router = useRouter();
  const session = useSession();
  const tenant = useTenant();
  const term = useTerm();
  const overview = useOverview();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    logEvent('screen_viewed', { screen: 'overview' });
  }, []);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await overview.refetch();
    } finally {
      setRefreshing(false);
    }
  };

  const open = (action: NextStepAction) => {
    switch (action.type) {
      case 'ask':
        router.push(`/ask?question=${encodeURIComponent(action.question)}` as never);
        break;
      case 'saved':
        router.push(`/saved/${encodeURIComponent(action.savedIdeaId)}` as never);
        break;
      case 'forecast':
        router.push('/forecast' as never);
        break;
    }
  };

  const greeting = session?.user.firstName ? `Hi, ${session.user.firstName}` : 'Hi there';

  const header = (
    <View style={{ gap: spacing.sm }}>
      <AppText variant="title" accessibilityRole="header">
        {greeting}
      </AppText>
      <CompanyChip name={tenant.name} accent={tenant.accentColor} />
    </View>
  );

  if (overview.isPending || overview.isError) {
    return (
      <Screen testID="overview-screen">
        {header}
        {overview.isPending ? (
          <LoadingState label="Loading your overview…" />
        ) : (
          <ErrorState message="We couldn't load your overview." onRetry={() => overview.refetch()} />
        )}
      </Screen>
    );
  }

  const data = overview.data;
  // Show the tenant's chosen metrics, in its order, never more than four.
  const metrics = tenant.headlineMetrics
    .map((id) => data.metrics.find((m) => m.id === id))
    .filter((m): m is Metric => m !== undefined)
    .slice(0, MAX_HEADLINE_METRICS);
  const nextSteps = data.nextSteps.slice(0, 2);
  const isEmpty = metrics.length === 0 && nextSteps.length === 0;

  const panels = {
    cash: (
      <Pressable
        key="cash"
        accessibilityRole="button"
        accessibilityLabel={`${term('cash', 'Cash')}, ${formatValue(data.cash.today, data.cash.range.unit)} today. Open forecast.`}
        testID="cash-card"
        onPress={() => open({ type: 'forecast' })}>
        <Card tone="navy" style={{ gap: spacing.md }}>
          <AppText variant="label" onNavy muted>
            {term('cash', 'Cash')} today
          </AppText>
          <AppText variant="number" onNavy>
            {formatValue(data.cash.today, data.cash.range.unit)}
          </AppText>
          <RangeBar range={data.cash.range} label={`Likely range ${data.cash.horizonLabel}`} onNavy />
          <AppText variant="caption" onNavy muted>
            Updated {formatRelativeTime(data.asOf)}
          </AppText>
        </Card>
      </Pressable>
    ),
    metrics:
      metrics.length > 0 ? (
        <View key="metrics" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
          {metrics.map((metric) => (
            <MetricTile key={metric.id} metric={metric} label={term(metric.id, metric.label)} />
          ))}
        </View>
      ) : null,
    nextSteps:
      nextSteps.length > 0 ? (
        <View key="nextSteps" style={{ gap: spacing.md }}>
          <AppText variant="heading" accessibilityRole="header">
            Next steps
          </AppText>
          {nextSteps.map((step) => (
            <NextStepRow key={step.id} step={step} onPress={() => open(step.action)} />
          ))}
        </View>
      ) : null,
  };

  return (
    <Screen testID="overview-screen" refreshing={refreshing} onRefresh={refresh}>
      {header}
      {tenant.panels.map((id) => panels[id] ?? null)}
      {isEmpty ? (
        <EmptyState
          title="Nothing to show yet"
          message="Once your numbers have synced, your headline figures and next steps will appear here."
        />
      ) : null}
    </Screen>
  );
}

function MetricTile({ metric, label }: { metric: Metric; label: string }) {
  return (
    <Card style={{ flexBasis: '47%', flexGrow: 1, gap: spacing.xs }} testID={`metric-${metric.id}`}>
      <AppText variant="label" muted>
        {label}
      </AppText>
      <AppText variant="numberSmall" adjustsFontSizeToFit numberOfLines={1}>
        {formatValue(metric.value, metric.unit, { compact: true })}
      </AppText>
      {metric.change ? <ChangeText change={metric.change} /> : null}
    </Card>
  );
}

function NextStepRow({ step, onPress }: { step: NextStep; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${step.title}. ${step.detail}`}
      onPress={onPress}
      style={({ pressed }) => ({
        minHeight: MIN_TAP,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.lg,
        borderRadius: radii.lg,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.hairline,
        opacity: pressed ? 0.7 : 1,
      })}>
      <View style={{ flex: 1, gap: spacing.xs }}>
        <AppText variant="bodyStrong">{step.title}</AppText>
        <AppText variant="caption" muted>
          {step.detail}
        </AppText>
      </View>
      <AppText variant="heading" muted accessibilityElementsHidden importantForAccessibility="no">
        ›
      </AppText>
    </Pressable>
  );
}
