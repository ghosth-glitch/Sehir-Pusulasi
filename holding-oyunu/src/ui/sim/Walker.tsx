import { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

import { C, F } from '../theme';
import type { Path, Visit } from './plan';
import { Strip, type Frame } from './Sprite';

/** Planlanan yolu arayüz iş parçacığında yürüyen ziyaretçi */
export const Walker = memo(function Walker({ look, visit, frame, tick, say }: { look: number; visit: Visit; frame: Frame; tick: SharedValue<number>; say: string | null }) {
  const clock = useSharedValue(0);
  const { t, x, y, dir, walk, end, quitAt } = visit;
  useEffect(() => {
    clock.set(withTiming(end, { duration: end, easing: Easing.linear }));
    return () => cancelAnimation(clock);
  }, [clock, end]);
  const { w, h } = frame;
  const place = useAnimatedStyle(() => {
    const now = clock.get();
    let i = 0;
    while (i < t.length - 2 && now >= t[i + 1]) i++;
    const k = Math.min(1, Math.max(0, (now - t[i]) / Math.max(1, t[i + 1] - t[i])));
    const py = y[i] + (y[i + 1] - y[i]) * k;
    return {
      opacity: Math.min(1, now / 250, Math.max(0, (end - now) / 250)),
      zIndex: Math.round(py * 1000),
      transform: [{ translateX: (x[i] + (x[i + 1] - x[i]) * k) * w }, { translateY: py * h }],
    };
  });
  // Saat, stilin kendi içinde okunmalı: yardımcı işlevin içinde okunursa stil bir daha yenilenmez, karakter ilk yönünde kalır
  const showing = (now: number, d: number, moving: boolean) => {
    'worklet';
    let i = 0;
    while (i < t.length - 2 && now >= t[i + 1]) i++;
    return dir[i] === d && walk[i] === moving ? 1 : 0;
  };
  const w0 = useAnimatedStyle(() => ({ opacity: showing(clock.get(), 0, true) }));
  const w1 = useAnimatedStyle(() => ({ opacity: showing(clock.get(), 1, true) }));
  const w2 = useAnimatedStyle(() => ({ opacity: showing(clock.get(), 2, true) }));
  const w3 = useAnimatedStyle(() => ({ opacity: showing(clock.get(), 3, true) }));
  const s0 = useAnimatedStyle(() => ({ opacity: showing(clock.get(), 0, false) }));
  const s1 = useAnimatedStyle(() => ({ opacity: showing(clock.get(), 1, false) }));
  const s2 = useAnimatedStyle(() => ({ opacity: showing(clock.get(), 2, false) }));
  const s3 = useAnimatedStyle(() => ({ opacity: showing(clock.get(), 3, false) }));
  const bubble = useAnimatedStyle(() => {
    const d = quitAt === null ? -1 : clock.get() - quitAt;
    return { opacity: d > 0 && d < 2600 ? 1 : 0 };
  });
  const name = `kisi-${look}`;
  return (
    <Animated.View pointerEvents="none" style={[st.at, place]}>
      <Animated.View style={[st.at, w0]}><Strip name={`${name}-a`} frame={frame} tick={tick} /></Animated.View>
      <Animated.View style={[st.at, w1]}><Strip name={`${name}-a`} frame={frame} tick={tick} flip /></Animated.View>
      <Animated.View style={[st.at, w2]}><Strip name={`${name}-y`} frame={frame} tick={tick} flip /></Animated.View>
      <Animated.View style={[st.at, w3]}><Strip name={`${name}-y`} frame={frame} tick={tick} /></Animated.View>
      <Animated.View style={[st.at, s0]}><Strip name={`${name}-dur-a`} frame={frame} /></Animated.View>
      <Animated.View style={[st.at, s1]}><Strip name={`${name}-dur-a`} frame={frame} flip /></Animated.View>
      <Animated.View style={[st.at, s2]}><Strip name={`${name}-dur-y`} frame={frame} flip /></Animated.View>
      <Animated.View style={[st.at, s3]}><Strip name={`${name}-dur-y`} frame={frame} /></Animated.View>
      {say ? <Animated.View style={[st.bubble, { top: -frame.unit * 1.35 - 22 }, bubble]}><Text numberOfLines={1} style={st.say}>{say}</Text></Animated.View> : null}
    </Animated.View>
  );
});

/** Satışta kasadan yükselen tutar */
export function SalePop({ text, x, y }: { text: string; x: number; y: number }) {
  const t = useSharedValue(0);
  useEffect(() => { t.set(withTiming(1, { duration: 1500, easing: Easing.out(Easing.quad) })); }, [t]);
  const rise = useAnimatedStyle(() => ({ opacity: Math.min(1, (1 - t.get()) * 2.5), transform: [{ translateY: -46 * t.get() }] }));
  return <Animated.View pointerEvents="none" style={[st.pop, { left: x - 60, top: y - 60 }, rise]}><Text style={st.popText}>{text}</Text></Animated.View>;
}

/** Satılan araç kapıdan çıkıp gider */
export const Drive = memo(function Drive({ name, line, frame }: { name: string; line: Path; frame: Frame & { scale: number } }) {
  const t = useSharedValue(0);
  const { x, y, at, length } = line;
  const ms = (length / frame.scale / 2.4) * 1000;
  useEffect(() => { t.set(withTiming(1, { duration: ms, easing: Easing.in(Easing.quad) })); }, [t, ms]);
  const { w, h } = frame;
  const index = (now: number) => {
    'worklet';
    let i = 0;
    while (i < at.length - 2 && now >= at[i + 1]) i++;
    return i;
  };
  const place = useAnimatedStyle(() => {
    const i = index(t.get());
    const k = (t.get() - at[i]) / Math.max(0.0001, at[i + 1] - at[i]);
    const py = y[i] + (y[i + 1] - y[i]) * k;
    return { opacity: Math.min(1, t.get() * 8), zIndex: Math.round(py * 1000), transform: [{ translateX: (x[i] + (x[i + 1] - x[i]) * k) * w }, { translateY: py * h }] };
  });
  const dirIs = (now: number, d: number) => {
    'worklet';
    const i = index(now);
    const right = x[i + 1] >= x[i];
    const down = y[i + 1] >= y[i];
    return (right ? (down ? 0 : 3) : down ? 1 : 2) === d ? 1 : 0;
  };
  const d0 = useAnimatedStyle(() => ({ opacity: dirIs(t.get(), 0) }));
  const d1 = useAnimatedStyle(() => ({ opacity: dirIs(t.get(), 1) }));
  const d2 = useAnimatedStyle(() => ({ opacity: dirIs(t.get(), 2) }));
  const d3 = useAnimatedStyle(() => ({ opacity: dirIs(t.get(), 3) }));
  return (
    <Animated.View pointerEvents="none" style={[st.at, place]}>
      <Animated.View style={[st.at, d0]}><Strip name={`${name}-a`} frame={frame} /></Animated.View>
      <Animated.View style={[st.at, d1]}><Strip name={`${name}-a`} frame={frame} flip /></Animated.View>
      <Animated.View style={[st.at, d2]}><Strip name={`${name}-y`} frame={frame} flip /></Animated.View>
      <Animated.View style={[st.at, d3]}><Strip name={`${name}-y`} frame={frame} /></Animated.View>
    </Animated.View>
  );
});

export const Tag = ({ text, tone }: { text: string; tone: string }) => <View style={[st.tag, { backgroundColor: tone }]}><Text style={st.tagText}>{text}</Text></View>;

const st = StyleSheet.create({
  at: { position: 'absolute', left: 0, top: 0, width: 0, height: 0 },
  bubble: { position: 'absolute', left: -60, width: 120, alignItems: 'center' },
  say: { fontFamily: F.semi, fontSize: 12, lineHeight: 16, color: C.ink, backgroundColor: '#fff', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 8, overflow: 'hidden' },
  pop: { position: 'absolute', width: 120, alignItems: 'center', zIndex: 3000 },
  popText: { fontFamily: F.bold, fontSize: 17, lineHeight: 22, color: C.ink, backgroundColor: C.sign, paddingHorizontal: 8, borderRadius: 6, overflow: 'hidden' },
  tag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  tagText: { fontFamily: F.bold, fontSize: 14, lineHeight: 18, color: '#fff' },
});
