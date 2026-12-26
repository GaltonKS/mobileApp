import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { logEvent, useForecast } from '@/api';
import { AppText, Card, ErrorState, LoadingState, Screen } from '@/components';
import { useTerm } from '@/tenant';
import { formatValue } from '@/lib/format';
import { colors, MIN_TAP, radii, spacing } from '@/theme';
import type { Forecast, ForecastHorizon } from '@/types';

import { ForecastChart } from './ForecastChart';

const HORIZONS: { id: ForecastHorizon; label: string; words: string }[] = [
  { id: '3m', label: '3 months', words: 'in 3 months' },
  { id: '6m', label: '6 months', words: 'in 6 months' },
  { id: '12m', label: '12 months', words: 'in 12 months' },
];

function RangeSwitch({ value, onChange }: { value: ForecastHorizon; onChange: (h: ForecastHorizon) => void }) {
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        padding: spacing.xs,
        borderRadius: radii.pill,
        backgroundColor: colors.card,
        borderWidth: 1,
        borderColor: colors.hairline,
      }}>
      {HORIZONS.map((h) => {
        const selected = h.id === value;
        return (
          <Pressable
            key={h.id}
            testID={`range-${h.id}`}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onChange(h.id)}
            style={{
              flex: 1,
              minHeight: MIN_TAP,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: radii.pill,
              backgroundColor: selected ? colors.navy : 'transparent',
            }}>
            <AppText variant="label" onNavy={selected}>
              {h.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

function StatTiles({ forecast }: { forecast: Forecast }) {
  return (
    <View style={{ flexDirection: 'row', gap: spacing.lg }}>
      {forecast.stats.slice(0, 2).map((s, i) => {
        const value = formatValue(s.value, s.unit, { compact: true });
        return (
          <View
            key={s.label}
            testID={`stat-tile-${i}`}
            accessible
            accessibilityLabel={`${s.label}: ${value}${s.detail ? `, ${s.detail}` : ''}`}
            style={{ flex: 1, gap: spacing.xs }}>
            <AppText variant="label" muted>
              {s.label}
            </AppText>
            <AppText variant="numberSmall">{value}</AppText>
            {s.detail ? (
              <AppText variant="caption" muted>
                {s.detail}
              </AppText>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

function HowItsWorkedOut({ method }: { method: string[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Card testID="how-worked-out" style={{ gap: spacing.sm }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((o) => !o)}
        style={{ minHeight: MIN_TAP, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <AppText variant="heading">How this is worked out</AppText>
        <AppText variant="bodyStrong" accessible={false}>
          {open ? '−' : '+'}
        </AppText>
      </Pressable>
      {open ? (
        <View style={{ gap: spacing.sm }}>
          {method.map((line) => (
            <AppText key={line}>• {line}</AppText>
          ))}
          <AppText variant="label">What the labels mean</AppText>
          <AppText>• P50: the most likely result, the middle of the simulations.</AppText>
          <AppText>• P10: a low result. 1 in 10 outcomes is lower.</AppText>
          <AppText>• P90: a high result. 1 in 10 outcomes is higher.</AppText>
          <AppText>• P10 to P90 is the likely range shaded on the chart.</AppText>
        </View>
      ) : null}
    </Card>
  );
}

/** Forecast detail: opened from the Overview cash card. */
export function ForecastScreen() {
  const term = useTerm();
  const [horizon, setHorizon] = useState<ForecastHorizon>('3m');
  const forecast = useForecast(horizon);

  useEffect(() => {
    logEvent('screen_viewed', { screen: 'forecast' });
  }, []);
  useEffect(() => {
    logEvent('forecast_viewed', { horizon });
  }, [horizon]);

  const data = forecast.data;
  const words = HORIZONS.find((h) => h.id === horizon)?.words ?? '';

  return (
    <Screen
      testID="forecast-screen"
      variant="detail"
      refreshing={forecast.isRefetching}
      onRefresh={() => void forecast.refetch()}>
      <AppText variant="title">Forecast</AppText>
      <RangeSwitch value={horizon} onChange={setHorizon} />
      {forecast.isError ? (
        <ErrorState message="We couldn't load the forecast. Try again." onRetry={() => void forecast.refetch()} />
      ) : !data ? (
        <LoadingState label="Loading forecast…" detail="Getting the likely range for this period." />
      ) : (
        <>
          <Card tone="navy" testID="today-vs-likely" style={{ flexDirection: 'row', gap: spacing.md }}>
            <View
              accessible
              accessibilityLabel={`${term('cash', 'Cash')} today ${formatValue(data.today, data.unit)}`}
              style={{ flex: 1, gap: spacing.xs }}>
              <AppText variant="label" onNavy muted>
                {term('cash', 'Cash')} today
              </AppText>
              <AppText variant="numberSmall" onNavy>
                {formatValue(data.today, data.unit)}
              </AppText>
            </View>
            <View
              accessible
              accessibilityLabel={`Most likely ${words} ${formatValue(data.mostLikely, data.unit)}`}
              style={{ flex: 1, gap: spacing.xs }}>
              <AppText variant="label" onNavy muted>
                Most likely {words}
              </AppText>
              <AppText variant="numberSmall" onNavy>
                {formatValue(data.mostLikely, data.unit)}
              </AppText>
            </View>
          </Card>
          <Card testID="forecast-chart-card" style={{ paddingHorizontal: spacing.md, paddingVertical: spacing.md }}>
            <ForecastChart forecast={data} />
          </Card>
          <StatTiles forecast={data} />
          <HowItsWorkedOut method={data.method} />
        </>
      )}
    </Screen>
  );
}
