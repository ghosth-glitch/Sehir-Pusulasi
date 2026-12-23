import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Line, Path, Rect } from 'react-native-svg';

import { useReduced } from '@/settings';

import { C } from './theme';

/** Soldan sağa açılır. Dış ve iç katman ters yönde kayar: çizgi yerinde durur, yalnız transform canlanır. */
function Reveal({ w, h, on, children }: { w: number; h: number; on: boolean; children: ReactNode }) {
  const reduced = useReduced();
  const still = !on || reduced;
  const t = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    t.set(still ? 1 : withTiming(1, { duration: 750, easing: Easing.out(Easing.cubic) }));
  }, [still, t]);
  const outer = useAnimatedStyle(() => ({ transform: [{ translateX: (t.get() - 1) * w }] }));
  const inner = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - t.get()) * w }] }));
  return (
    <View style={{ width: w, height: h, overflow: 'hidden' }}>
      <Animated.View style={[{ width: w, height: h, overflow: 'hidden' }, outer]}><Animated.View style={inner}>{children}</Animated.View></Animated.View>
    </View>
  );
}

/** Son fiyatın üstünde atan nokta */
function LiveDot({ x, y, color }: { x: number; y: number; color: string }) {
  const t = useSharedValue(0);
  const reduced = useReduced();
  useEffect(() => {
    if (reduced) return;
    t.set(withRepeat(withTiming(1, { duration: 1500, easing: Easing.out(Easing.quad) }), -1));
    return () => cancelAnimation(t);
  }, [reduced, t]);
  const ring = useAnimatedStyle(() => ({ opacity: 0.45 * (1 - t.get()), transform: [{ scale: 1 + t.get() * 2.6 }] }));
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x - 5, top: y - 5, width: 10, height: 10 }}>
      <Animated.View style={[StyleSheet.absoluteFill, { borderRadius: 5, backgroundColor: color }, ring]} />
      <View style={{ flex: 1, borderRadius: 5, backgroundColor: color, borderWidth: 2, borderColor: '#fff' }} />
    </View>
  );
}

/** Dolgulu çizgi grafik. `level` kesikli referans çizgisidir (ör. maliyet). */
export function LineChart({ data, height, color, level, label }: { data: number[]; height: number; color: string; level?: number; label: string }) {
  const [w, setW] = useState(0);
  const big = height >= 90;
  const span = big ? Math.max(0, w - 15) : w;
  const all = level === undefined ? data : [...data, level];
  const lo = Math.min(...all);
  const hi = Math.max(...all);
  const pad = big ? 8 : 4;
  const y = (v: number) => (hi === lo ? height / 2 : pad + (1 - (v - lo) / (hi - lo)) * (height - pad * 2));
  const x = (i: number) => (data.length < 2 ? 0 : (i / (data.length - 1)) * span);
  const path = data.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  return (
    <View style={{ height }} onLayout={(e) => setW(e.nativeEvent.layout.width)} accessible accessibilityRole="image" accessibilityLabel={label}>
      {w > 0 && data.length > 1 ? (
        <Reveal w={w} h={height} on={big}>
          <Svg width={w} height={height}>
            {big ? [0.2, 0.4, 0.6, 0.8].map((k) => <Line key={k} x1={0} x2={w} y1={height * k} y2={height * k} stroke={C.line} strokeWidth={1} opacity={0.7} />) : null}
            <Path d={`${path} L${span} ${height} L0 ${height} Z`} fill={color} opacity={0.12} />
            <Path d={path} stroke={color} strokeWidth={big ? 2.5 : 2} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            {level !== undefined ? <Line x1={0} x2={w} y1={y(level)} y2={y(level)} stroke={C.ink} strokeWidth={1} strokeDasharray="4 4" opacity={0.5} /> : null}
          </Svg>
          {big ? <LiveDot x={span} y={y(data[data.length - 1])} color={color} /> : null}
        </Reveal>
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
        <Reveal w={w} h={height} on>
          <Svg width={w} height={height}>
            {data.map((v, i) => {
              const h = Math.max(1.5, (Math.abs(v) / span) * height);
              const last = i === data.length - 1;
              return <Rect key={i} x={i * slot + slot * 0.15} width={slot * 0.7} y={v >= 0 ? zero - h : zero} height={h} rx={2} fill={v >= 0 ? C.up : C.down} opacity={last ? 1 : 0.62} />;
            })}
            <Line x1={0} x2={w} y1={zero} y2={zero} stroke={C.line} strokeWidth={1} />
          </Svg>
        </Reveal>
      ) : null}
    </View>
  );
}
