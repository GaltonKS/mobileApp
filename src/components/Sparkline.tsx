import { useId, useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';

type SparklineProps = {
  /** Server values, left to right. Layout only; the app does not invent points. */
  values: number[];
  color: string;
  fill?: string;
  height?: number;
  markerColor?: string;
};

/** Compact trend line. Hidden when there are fewer than two real points. */
export function Sparkline({ values, color, fill, height = 70, markerColor }: SparklineProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [width, setWidth] = useState(0);
  if (values.length < 2) return null;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pad = 6;
  const x = (i: number) => pad + (i / (values.length - 1)) * Math.max(width - pad * 2, 0);
  const y = (v: number) => pad + (1 - (v - min) / span) * (height - pad * 2);
  const line = values.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  const area = `${line} L${x(values.length - 1).toFixed(1)} ${height} L${x(0).toFixed(1)} ${height} Z`;
  const last = values[values.length - 1];

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height }} accessibilityElementsHidden>
      {width > 0 ? (
        <Svg width={width} height={height}>
          <Defs>
            <LinearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={fill ?? color} stopOpacity="0.28" />
              <Stop offset="1" stopColor={fill ?? color} stopOpacity="0" />
            </LinearGradient>
          </Defs>
          <Path d={area} fill={`url(#s${id})`} />
          <Path d={line} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
          <Circle cx={x(values.length - 1)} cy={y(last)} r={4.5} fill={markerColor ?? color} stroke={color} strokeWidth={2} />
        </Svg>
      ) : null}
    </View>
  );
}
