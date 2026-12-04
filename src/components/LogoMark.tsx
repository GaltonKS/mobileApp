import { useId } from 'react';
import Svg, { Circle, Defs, G, LinearGradient, Path, Stop } from 'react-native-svg';

/**
 * GaltonKS mark, ported from the website's Logo.tsx so the app and site share
 * one mark: navy plate, pale plate, and the dotted plate running navy to gold.
 */
const NAVY = '#000815';
const PLATE = 'M2 14 L28 2 L54 14 L28 26 Z';

const DOTS: [number, number][] = [];
for (let i = 1; i <= 4; i++) for (let j = 1; j <= 4; j++) DOTS.push([i / 5, j / 5]);
const at = (u: number, v: number): [number, number] => [2 + 26 * u + 26 * v, 14 - 12 * u + 12 * v];

export function LogoMark({ width = 44, onDark = false }: { width?: number; onDark?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg
      viewBox="0 0 56 44"
      width={width}
      height={(width * 44) / 56}
      accessibilityLabel="GaltonKS"
      accessibilityRole="image">
      <Defs>
        <LinearGradient id={`${id}top`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={NAVY} />
          <Stop offset="0.55" stopColor="#3a3424" />
          <Stop offset="1" stopColor="#d9a62e" />
        </LinearGradient>
        <LinearGradient id={`${id}mid`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#8f8a80" />
          <Stop offset="1" stopColor="#efe2c4" />
        </LinearGradient>
      </Defs>
      <G transform="translate(0 16)">
        <Path d={PLATE} fill={onDark ? '#1b2638' : NAVY} stroke={onDark ? '#6d7686' : 'none'} strokeWidth={0.5} />
        <Path d="M15 8 L41 20 M15 20 L41 8" stroke={onDark ? '#4a5466' : '#3b4658'} strokeWidth={0.6} />
      </G>
      <G transform="translate(0 8)">
        <Path d={PLATE} fill={`url(#${id}mid)`} stroke="#fdfaf3" strokeWidth={0.5} />
        <Path d="M15 8 L41 20 M15 20 L41 8" stroke="#fdfaf3" strokeWidth={0.5} opacity={0.8} />
      </G>
      <Path d={PLATE} fill={`url(#${id}top)`} stroke="#e8b83a" strokeWidth={0.6} />
      {DOTS.map(([u, v]) => {
        const [x, y] = at(u, v);
        return <Circle key={`${u}-${v}`} cx={x} cy={y} r={1.05} fill="#f2c14e" opacity={0.45 + 0.55 * u} />;
      })}
    </Svg>
  );
}
