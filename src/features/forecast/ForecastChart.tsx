import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import { AppText } from '@/components';
import { formatDate, formatValue } from '@/lib/format';
import { chartColors, spacing } from '@/theme';
import type { Forecast } from '@/types';

const HEIGHT = 260;
const PAD_TOP = 12;
const PAD_BOTTOM = 12;
const Y_AXIS_WIDTH = 48;

/** Display-only axis ticks. Values stay the server's; this only picks readable labels. */
export function chartTicks(min: number, max: number, count = 4): number[] {
  const span = max - min || 1;
  const raw = span / Math.max(count - 1, 1);
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const residual = raw / magnitude;
  const step = (residual >= 5 ? 10 : residual >= 2 ? 5 : residual >= 1 ? 2 : 1) * magnitude;
  const start = Math.ceil(min / step) * step;
  const ticks: number[] = [];
  for (let value = start; value <= max + step * 0.01; value += step) {
    ticks.push(value);
  }
  return ticks.length > 0 ? ticks : [min, max];
}

/** Scale that always includes the cash range and the safety line when one is set. */
export function chartDomain(forecast: Forecast): { min: number; max: number } {
  const values = forecast.points.flatMap((p) => [p.p10, p.p90]);
  if (forecast.safetyLine !== null) values.push(forecast.safetyLine);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const pad = (rawMax - rawMin) * 0.08 || Math.abs(rawMax) * 0.05 || 1;
  return { min: rawMin - pad, max: rawMax + pad };
}

/** Plain-language summary read by screen readers instead of the drawing. */
export function chartSummary(forecast: Forecast): string {
  const { points, unit, safetyLine } = forecast;
  const fmt = (n: number) => formatValue(n, unit, { compact: true });
  const first = points[0];
  const last = points[points.length - 1];
  if (!first || !last) return 'No forecast data to chart.';
  const parts = [
    `Chart of likely cash from ${formatDate(first.date)} to ${formatDate(last.date)}.`,
    `Most likely goes from ${fmt(first.p50)} to ${fmt(last.p50)}.`,
    `Likely range at the end is ${fmt(last.p10)} to ${fmt(last.p90)}.`,
  ];
  if (safetyLine !== null) parts.push(`Your safety line is ${fmt(safetyLine)}.`);
  return parts.join(' ');
}

/**
 * Line and band chart drawn with react-native-svg. Colors come from the fixed
 * chartColors palette. Pixel positions are layout only; values are the server's.
 */
export function ForecastChart({ forecast }: { forecast: Forecast }) {
  const [width, setWidth] = useState(0);
  const { points, safetyLine, unit } = forecast;
  const { min, max } = chartDomain(forecast);
  const span = max - min || 1;
  const ticks = chartTicks(min, max);
  const plotWidth = Math.max(width - Y_AXIS_WIDTH, 0);

  const x = (i: number) => (points.length > 1 ? (i / (points.length - 1)) * plotWidth : 0);
  const y = (v: number) => PAD_TOP + (1 - (v - min) / span) * (HEIGHT - PAD_TOP - PAD_BOTTOM);

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i)} ${y(p.p50)}`).join(' ');
  const band =
    points.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i)} ${y(p.p90)}`).join(' ') +
    ' ' +
    [...points]
      .map((p, i) => ({ p, i }))
      .reverse()
      .map(({ p, i }) => `L${x(i)} ${y(p.p10)}`)
      .join(' ') +
    ' Z';

  const first = points[0];
  const last = points[points.length - 1];
  const fmt = (n: number) => formatValue(n, unit, { compact: true });

  return (
    <View
      testID="forecast-chart"
      accessible
      accessibilityRole="image"
      accessibilityLabel={chartSummary(forecast)}
      style={{ gap: spacing.sm }}>
      <View
        testID="chart-scale"
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={{ height: HEIGHT, flexDirection: 'row' }}>
        <View style={{ width: Y_AXIS_WIDTH, height: HEIGHT }}>
          {ticks.map((tick) => (
            <AppText
              key={tick}
              testID={`chart-tick-${tick}`}
              variant="caption"
              color={chartColors.axisText}
              style={{ position: 'absolute', top: y(tick) - 9, left: 0, width: Y_AXIS_WIDTH - 4 }}>
              {fmt(tick)}
            </AppText>
          ))}
        </View>
        <View style={{ flex: 1, height: HEIGHT }}>
          {plotWidth > 0 && points.length > 0 ? (
            <Svg width={plotWidth} height={HEIGHT}>
              {ticks.map((tick) => (
                <Line
                  key={tick}
                  x1={0}
                  x2={plotWidth}
                  y1={y(tick)}
                  y2={y(tick)}
                  stroke={chartColors.grid}
                  strokeWidth={1}
                />
              ))}
              <Path d={band} fill={chartColors.band} />
              {safetyLine !== null ? (
                <Line
                  testID="chart-safety-line"
                  x1={0}
                  x2={plotWidth}
                  y1={y(safetyLine)}
                  y2={y(safetyLine)}
                  stroke={chartColors.safetyLine}
                  strokeWidth={2}
                  strokeDasharray="6 4"
                />
              ) : null}
              <Path d={line} fill="none" stroke={chartColors.line} strokeWidth={3} strokeLinejoin="round" />
              {last ? <Circle cx={x(points.length - 1)} cy={y(last.p50)} r={4} fill={chartColors.line} /> : null}
            </Svg>
          ) : null}
          {safetyLine !== null && plotWidth > 0 ? (
            <AppText
              variant="caption"
              color={chartColors.safetyLine}
              style={{ position: 'absolute', left: 0, top: Math.max(0, y(safetyLine) - 18) }}>
              Safety line {fmt(safetyLine)}
            </AppText>
          ) : null}
        </View>
      </View>
      {first && last ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingLeft: Y_AXIS_WIDTH }}>
          <AppText variant="caption" color={chartColors.axisText}>
            {formatDate(first.date)}
          </AppText>
          <AppText variant="caption" color={chartColors.axisText}>
            {formatDate(last.date)}
          </AppText>
        </View>
      ) : null}
      <View style={{ gap: spacing.xs }}>
        <LegendItem swatch={chartColors.line} label="Most likely" />
        <LegendItem swatch={chartColors.band} label="Likely range" />
        {safetyLine !== null ? (
          <LegendItem swatch={chartColors.safetyLine} label={`Safety line (${fmt(safetyLine)})`} />
        ) : null}
      </View>
    </View>
  );
}

function LegendItem({ swatch, label }: { swatch: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
      <View style={{ width: 16, height: 8, borderRadius: 4, backgroundColor: swatch }} />
      <AppText variant="caption">{label}</AppText>
    </View>
  );
}
