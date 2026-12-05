import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Line, Path } from 'react-native-svg';

import { AppText } from '@/components';
import { formatDate, formatValue } from '@/lib/format';
import { chartColors, spacing } from '@/theme';
import type { Forecast } from '@/types';

const HEIGHT = 200;
const PAD = 8;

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

  const values = points.flatMap((p) => [p.p10, p.p90]);
  if (safetyLine !== null) values.push(safetyLine);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;

  const x = (i: number) => PAD + (points.length > 1 ? (i / (points.length - 1)) * (width - PAD * 2) : 0);
  const y = (v: number) => PAD + (1 - (v - min) / span) * (HEIGHT - PAD * 2);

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

  return (
    <View
      testID="forecast-chart"
      accessible
      accessibilityRole="image"
      accessibilityLabel={chartSummary(forecast)}
      style={{ gap: spacing.sm }}>
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height: HEIGHT }}>
        {width > 0 && points.length > 0 ? (
          <Svg width={width} height={HEIGHT}>
            <Line x1={PAD} x2={width - PAD} y1={HEIGHT - PAD} y2={HEIGHT - PAD} stroke={chartColors.grid} strokeWidth={1} />
            <Path d={band} fill={chartColors.band} />
            {safetyLine !== null ? (
              <Line
                testID="chart-safety-line"
                x1={PAD}
                x2={width - PAD}
                y1={y(safetyLine)}
                y2={y(safetyLine)}
                stroke={chartColors.safetyLine}
                strokeWidth={2}
                strokeDasharray="6 4"
              />
            ) : null}
            <Path d={line} fill="none" stroke={chartColors.line} strokeWidth={3} strokeLinejoin="round" />
          </Svg>
        ) : null}
      </View>
      {first && last ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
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
          <LegendItem swatch={chartColors.safetyLine} label={`Safety line (${formatValue(safetyLine, unit, { compact: true })})`} />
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
