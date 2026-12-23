import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Line, Path, Rect } from 'react-native-svg';

import { C } from './theme';

/** Dolgulu çizgi grafik. `level` kesikli referans çizgisidir (ör. maliyet). */
export function LineChart({ data, height, color, level, label }: { data: number[]; height: number; color: string; level?: number; label: string }) {
  const [w, setW] = useState(0);
  const all = level === undefined ? data : [...data, level];
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const y = (v: number) => (hi === lo ? height / 2 : 4 + (1 - (v - lo) / (hi - lo)) * (height - 8));
  const x = (i: number) => (data.length < 2 ? 0 : (i / (data.length - 1)) * w);
  const path = data.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  return (
    <View style={{ height }} onLayout={(e) => setW(e.nativeEvent.layout.width)} accessible accessibilityRole="image" accessibilityLabel={label}>
      {w > 0 && data.length > 1 ? (
        <Svg width={w} height={height}>
          <Path d={`${path} L${w} ${height} L0 ${height} Z`} fill={color} opacity={0.12} />
          <Path d={path} stroke={color} strokeWidth={2} fill="none" strokeLinejoin="round" />
          {level !== undefined ? <Line x1={0} x2={w} y1={y(level)} y2={y(level)} stroke={C.ink} strokeWidth={1} strokeDasharray="4 4" opacity={0.5} /> : null}
        </Svg>
      ) : null}
    </View>
  );
}

/** Aylık kâr/zarar çubukları (sıfır çizgisinin altı zarar) */
export function ProfitBars({ data, height, label }: { data: number[]; height: number; label: string }) {
  const [w, setW] = useState(0);
  const hi = Math.max(0, ...data);
  const lo = Math.min(0, ...data);
  const span = hi - lo || 1;
  const zero = (hi / span) * height;
  const slot = w / Math.max(12, data.length);
  return (
    <View style={{ height }} onLayout={(e) => setW(e.nativeEvent.layout.width)} accessible accessibilityRole="image" accessibilityLabel={label}>
      {w > 0 ? (
        <Svg width={w} height={height}>
          {data.map((v, i) => {
            const h = Math.max(1.5, (Math.abs(v) / span) * height);
            return <Rect key={i} x={i * slot + slot * 0.15} width={slot * 0.7} y={v >= 0 ? zero - h : zero} height={h} rx={1.5} fill={v >= 0 ? C.up : C.down} />;
          })}
          <Line x1={0} x2={w} y1={zero} y2={zero} stroke={C.line} strokeWidth={1} />
        </Svg>
      ) : null}
    </View>
  );
}
