import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { logEvent, useForecast, useOverview } from '@/api';
import {
  AppHeader,
  AppText,
  ChangeText,
  EmptyState,
  ErrorState,
  KpiCard,
  LoadingState,
  LogoMark,
  RangeBar,
  Screen,
  SlidingPills,
  Sparkline,
  useTabBarSpace,
} from '@/components';
import { useSession } from '@/features/auth';
import { formatRelativeTime, formatValue } from '@/lib/format';
import { useTenant, useTerm } from '@/tenant';
import { accentColor, colors, MIN_TAP, radii, spacing } from '@/theme';
import type { Metric, NextStep, NextStepAction } from '@/types';

const MAX_HEADLINE_METRICS = 4;
const CASH_ID = 'cash';

function weekdayDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

export function OverviewScreen() {
  const router = useRouter();
  const session = useSession();
  const tenant = useTenant();
  const term = useTerm();
  const overview = useOverview();
  const forecast = useForecast('3m');
  const [refreshing, setRefreshing] = useState(false);
  const showCash = tenant.panels.includes('cash');
  const [selected, setSelected] = useState(showCash ? CASH_ID : (tenant.headlineMetrics[0] ?? CASH_ID));
  const tabBarSpace = useTabBarSpace();

  useEffect(() => {
    logEvent('screen_viewed', { screen: 'overview' });
  }, []);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([overview.refetch(), forecast.refetch()]);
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
  const cashSeries = useMemo(
    () => (forecast.data ? [forecast.data.today, ...forecast.data.points.map((p) => p.p50)] : []),
    [forecast.data],
  );

  if (overview.isPending || overview.isError) {
    return (
      <Screen testID="overview-screen" bottomInset={tabBarSpace}>
        <AppHeader />
        {overview.isPending ? (
          <LoadingState label="Loading your overview…" detail="Pulling this month's headline numbers." />
        ) : (
          <ErrorState message="We couldn't load your overview." onRetry={() => overview.refetch()} />
        )}
      </Screen>
    );
  }

  const data = overview.data;
  const metrics = tenant.headlineMetrics
    .map((id) => data.metrics.find((m) => m.id === id))
    .filter((m): m is Metric => m !== undefined)
    .slice(0, MAX_HEADLINE_METRICS);
  const nextSteps = data.nextSteps.slice(0, 2);
  const isEmpty = metrics.length === 0 && nextSteps.length === 0;
  const selectedMetric = metrics.find((m) => m.id === selected);
  const showingCash = showCash && (selected === CASH_ID || !selectedMetric);

  const pills = [
    ...(showCash ? [{ id: CASH_ID, label: term('cash', 'Cash') }] : []),
    ...metrics.map((metric) => ({ id: metric.id, label: term(metric.id, metric.label) })),
  ];

  const heroValue = showingCash
    ? formatValue(data.cash.today, data.cash.range.unit)
    : formatValue(selectedMetric!.value, selectedMetric!.unit);
  const heroLabel = showingCash ? `${term('cash', 'Cash')} today` : term(selectedMetric!.id, selectedMetric!.label);
  const cta = showingCash
    ? 'See the cash forecast'
    : `Ask about ${term(selectedMetric!.id, selectedMetric!.label).toLowerCase()}`;

  const openHero = () => {
    if (showingCash) {
      open({ type: 'forecast' });
      return;
    }
    open({
      type: 'ask',
      question: `What's going on with ${term(selectedMetric!.id, selectedMetric!.label).toLowerCase()}?`,
    });
  };

  return (
    <Screen
      testID="overview-screen"
      refreshing={refreshing}
      onRefresh={refresh}
      bottomInset={tabBarSpace}
      contentStyle={{ gap: spacing.xs, paddingTop: spacing.sm, paddingBottom: spacing.sm }}>
      <AppHeader />
      <View style={{ gap: spacing.xs }}>
        <AppText variant="caption" muted>
          {weekdayDate(data.asOf)}
        </AppText>
        <AppText variant="title" accessibilityRole="header" style={{ color: colors.navy }}>
          {greeting}
        </AppText>
      </View>

      {showCash || (tenant.panels.includes('metrics') && metrics.length > 0) ? (
        <View
          style={{
            backgroundColor: colors.navy,
            borderRadius: 28,
            padding: spacing.sm,
            gap: spacing.xs,
          }}>
          {pills.length > 1 ? (
            <SlidingPills items={pills} value={showingCash ? CASH_ID : selected} onChange={setSelected} />
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${heroLabel}, ${heroValue}. ${cta}.`}
            testID="cash-card"
            onPress={openHero}
            style={{ gap: spacing.xs }}>
            <AppText variant="label" onNavy muted>
              {heroLabel}
            </AppText>
            <AppText variant="number" onNavy>
              {heroValue}
            </AppText>
            {showingCash ? (
              <RangeBar range={data.cash.range} label={`Likely range ${data.cash.horizonLabel}`} onNavy />
            ) : selectedMetric?.change ? (
              <ChangeText change={selectedMetric.change} onNavy />
            ) : null}
            {showingCash && cashSeries.length > 1 ? (
              <Sparkline
                values={cashSeries}
                color={colors.onNavy}
                fill={colors.onNavy}
                markerColor={accentColor(tenant.accentColor)}
                height={28}
              />
            ) : null}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: spacing.xs,
                borderTopWidth: 1,
                borderTopColor: colors.onNavyLine,
                gap: spacing.sm,
              }}>
              <AppText variant="label" onNavy style={{ flex: 1 }}>
                {cta}
              </AppText>
              <AppText variant="caption" onNavy muted>
                Updated {formatRelativeTime(data.asOf)}
              </AppText>
              <AppText variant="heading" onNavy>
                →
              </AppText>
            </View>
          </Pressable>
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ask Galton anything"
        testID="ask-bar"
        onPress={() => router.push('/ask' as never)}
        style={{
          minHeight: MIN_TAP,
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.md,
          paddingHorizontal: spacing.lg,
          borderRadius: 28,
          backgroundColor: colors.card,
        }}>
        <LogoMark width={26} />
        <AppText muted style={{ flex: 1 }}>
          Ask Galton anything…
        </AppText>
      </Pressable>

      {tenant.panels.includes('metrics') && metrics.length > 0 ? (
        <View testID="metrics-grid" style={{ gap: spacing.xs }}>
          <AppText variant="heading" accessibilityRole="header">
            This month
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: spacing.xs }}>
            {metrics.map((metric) => (
              <KpiCard
                key={metric.id}
                metric={metric}
                label={term(metric.id, metric.label)}
                onPress={() => setSelected(metric.id)}
              />
            ))}
          </View>
        </View>
      ) : null}

      {tenant.panels.includes('nextSteps') && nextSteps.length > 0 ? (
        <View style={{ gap: spacing.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <AppText variant="heading" accessibilityRole="header">
              Today
            </AppText>
            <AppText variant="caption" muted>
              {nextSteps.length} to do
            </AppText>
          </View>
          {nextSteps.map((step) => (
            <NextStepRow key={step.id} step={step} onPress={() => open(step.action)} />
          ))}
        </View>
      ) : null}

      {isEmpty ? (
        <EmptyState
          title="Nothing to show yet"
          message="Once your numbers have synced, your headline figures and next steps will appear here."
        />
      ) : null}
    </Screen>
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
        opacity: pressed ? 0.7 : 1,
      })}>
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          borderWidth: 2,
          borderColor: colors.hairline,
          backgroundColor: colors.card,
        }}
      />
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
