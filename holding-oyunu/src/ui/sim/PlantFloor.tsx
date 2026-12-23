import { Image } from 'expo-image';
import { useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';

import type { Firm, SectorId } from '@/game/types';
import { useReduced } from '@/settings';

import { C } from '../theme';
import { measure, type Path } from './plan';
import { ROOM_ART, SPRITE_ART } from './roomArt';
import { ASPECT, plantRoom, plantTier, type PlantRoom } from './rooms';
import { facing, Fixed, RoomView, spriteBox, Strip, useTicker, type Frame } from './Sprite';
import { Tag } from './Walker';

/** Bantta ilerleyen tek ürün: istasyonları geçtikçe ham → yarı → bitmiş */
function Item({ name, line, stations, t, offset, frame }: { name: string; line: Path; stations: number[]; t: SharedValue<number>; offset: number; frame: Frame }) {
  const b = spriteBox(name, frame);
  const { x, y, at } = line;
  const { w, h } = frame;
  const first = stations[0] ?? 0.33;
  const last = stations[stations.length - 1] ?? 0.66;
  const width = b?.w ?? 0;
  const place = useAnimatedStyle(() => {
    const u = (t.get() + offset) % 1;
    let i = 0;
    while (i < at.length - 2 && u >= at[i + 1]) i++;
    const k = (u - at[i]) / Math.max(0.0001, at[i + 1] - at[i]);
    const py = y[i] + (y[i + 1] - y[i]) * k;
    return { opacity: Math.min(1, u * 18, (1 - u) * 18), zIndex: Math.round(py * 1000), transform: [{ translateX: (x[i] + (x[i + 1] - x[i]) * k) * w }, { translateY: py * h }] };
  });
  const slide = useAnimatedStyle(() => {
    const u = (t.get() + offset) % 1;
    return { transform: [{ translateX: -width * (u < first ? 0 : u < last ? 1 : 2) }] };
  });
  if (!b) return null;
  return (
    <Animated.View pointerEvents="none" style={[st.at, place]}>
      <View style={{ position: 'absolute', left: -b.w * b.ax, top: -b.h * b.ay, width: b.w, height: b.h, overflow: 'hidden' }}>
        <Animated.View style={[{ width: b.w * b.n, height: b.h }, slide]}><Image source={SPRITE_ART[name]} allowDownscaling={false} contentFit="fill" style={{ width: b.w * b.n, height: b.h }} /></Animated.View>
      </View>
    </Animated.View>
  );
}

function Line({ line, name, frame, scale, speed, spacing }: { line: PlantRoom['lines'][number]; name: string; frame: Frame; scale: number; speed: number; spacing: number }) {
  const path = useMemo(() => measure(line.pts), [line]);
  const t = useSharedValue(0);
  const ms = (path.length / scale / 0.75) * 1000;
  useEffect(() => {
    if (!speed) return;
    // Hız değişince ürünler yerinden kaldığı gibi sürsün
    const from = t.get() % 1;
    t.set(from);
    t.set(withRepeat(withTiming(from + 1, { duration: ms / speed, easing: Easing.linear }), -1));
    return () => cancelAnimation(t);
  }, [speed, ms, t]);
  const n = Math.max(3, Math.min(9, Math.round(path.length / scale / spacing)));
  return <>{Array.from({ length: n }, (_, i) => <Item key={i} name={name} line={path} stations={line.stations} t={t} offset={i / n} frame={frame} />)}</>;
}

function Smoke({ frame, tick, phase, spark }: { frame: Frame; tick: SharedValue<number>; phase: number; spark?: boolean }) {
  const r = frame.unit * (spark ? 0.1 : 0.32);
  const span = spark ? 6 : 24;
  const puff = useAnimatedStyle(() => {
    const u = ((tick.get() + phase) % span) / span;
    return { opacity: (1 - u) * (spark ? 1 : 0.6), transform: [{ translateY: -u * frame.unit * (spark ? 0.5 : 1.5) }, { translateX: (spark ? (phase % 5) - 2 : 0.5) * u * frame.unit * 0.35 }, { scale: 0.5 + u * (spark ? 0.4 : 1.2) }] };
  });
  return <Animated.View style={[{ position: 'absolute', left: -r, top: -r, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: spark ? '#FFD34D' : '#EEF4F2' }, puff]} />;
}

function Lamp({ frame, tick, phase }: { frame: Frame; tick: SharedValue<number>; phase: number }) {
  const r = frame.unit * 0.13;
  const blink = useAnimatedStyle(() => ({ opacity: (tick.get() + phase) % 10 < 5 ? 1 : 0.25 }));
  return <Animated.View style={[{ position: 'absolute', left: -r, top: -r, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: '#FF9F1C', boxShadow: '0px 0px 10px #FF9F1C' }, blink]} />;
}

function Forklift({ pts, frame, scale, on }: { pts: PlantRoom['loop'] & object; frame: Frame; scale: number; on: boolean }) {
  const path = useMemo(() => measure([...pts, pts[0]]), [pts]);
  const t = useSharedValue(0);
  useEffect(() => {
    if (!on) return;
    const from = t.get() % 1;
    t.set(from);
    t.set(withRepeat(withTiming(from + 1, { duration: (path.length / scale / 1.3) * 1000, easing: Easing.linear }), -1));
    return () => cancelAnimation(t);
  }, [on, path, scale, t]);
  const { x, y, at } = path;
  const { w, h } = frame;
  const spot = () => {
    'worklet';
    const u = t.get() % 1;
    let i = 0;
    while (i < at.length - 2 && u >= at[i + 1]) i++;
    return { i, k: (u - at[i]) / Math.max(0.0001, at[i + 1] - at[i]) };
  };
  const place = useAnimatedStyle(() => {
    const { i, k } = spot();
    const py = y[i] + (y[i + 1] - y[i]) * k;
    return { zIndex: Math.round(py * 1000), transform: [{ translateX: (x[i] + (x[i + 1] - x[i]) * k) * w }, { translateY: py * h }] };
  });
  const is = (d: number) => {
    'worklet';
    const { i } = spot();
    const right = x[i + 1] >= x[i];
    const down = y[i + 1] >= y[i];
    return (right ? (down ? 0 : 3) : down ? 1 : 2) === d ? 1 : 0;
  };
  const d0 = useAnimatedStyle(() => ({ opacity: is(0) }));
  const d1 = useAnimatedStyle(() => ({ opacity: is(1) }));
  const d2 = useAnimatedStyle(() => ({ opacity: is(2) }));
  const d3 = useAnimatedStyle(() => ({ opacity: is(3) }));
  return (
    <Animated.View pointerEvents="none" style={[st.at, place]}>
      <Animated.View style={[st.at, d0]}><Strip name="forklift-a" frame={frame} /></Animated.View>
      <Animated.View style={[st.at, d1]}><Strip name="forklift-a" frame={frame} flip /></Animated.View>
      <Animated.View style={[st.at, d2]}><Strip name="forklift-y" frame={frame} flip /></Animated.View>
      <Animated.View style={[st.at, d3]}><Strip name="forklift-y" frame={frame} /></Animated.View>
    </Animated.View>
  );
}

/** Bu sektörlerin üretim yerinde baretli işçi değil, kendi personeli çalışır */
const UNIFORM = new Set<SectorId>(['restoran', 'turizm', 'yazilim']);

/** Üretim yeri: bant hızı gerçek kapasite kullanımını izler */
export function PlantFloor({ firm: f, width, live }: { firm: Firm; width: number; live: boolean }) {
  const reduced = useReduced();
  const tier = plantTier(f.stage);
  const name = `${f.sector}-u${tier}`;
  const room = plantRoom(f.sector, tier);
  const on = live && !reduced && f.closedDays === 0;
  const tick = useTicker(on, 10);
  const frame = useMemo(() => ({ w: width, h: width / ASPECT, unit: (room?.scale ?? 0.1) * width }), [width, room]);
  if (!room || !ROOM_ART[name]) return <View style={{ width, height: width / ASPECT, backgroundColor: C.petrol }} />;
  // Üç kademe: her gün küçük oynamalarda animasyon yeniden kurulmasın
  const use = f.last.capacity > 0 ? f.last.produced / f.last.capacity : 0.6;
  const speed = on ? (use > 0.8 ? 1.5 : use > 0.45 ? 1.1 : 0.7) : 0;
  const spacing = f.sector === 'otomotiv' ? 2.5 : 1.25;
  return (
    <RoomView name={name} frame={frame} label={`${f.name} üretim hattı, ${on ? 'çalışıyor' : 'durdu'}`} overlay={f.closedDays > 0 ? <Tag text={`Üretim durdu, ${f.closedDays} gün`} tone={C.down} /> : !live ? <Tag text="Zaman durdu, bantlar bekliyor" tone="#24504D" /> : null}>
      <Image source={ROOM_ART[name]} contentFit="cover" transition={500} style={StyleSheet.absoluteFill} />
      {room.workers.map((x, i) => {
        const { side, flip } = facing(x.dir);
        return <Fixed key={i} p={x.p} frame={frame}><Strip name={UNIFORM.has(f.sector) ? `personel-${f.sector}-a` : `isci-${i % 3}-${side}`} frame={frame} tick={tick} phase={i * 3} flip={flip} /></Fixed>;
      })}
      {(room.fx ?? []).map((x, i) => (
        <Fixed key={i} p={x.p} frame={frame}>
          {x.kind === 'robot' ? <Strip name="robot" frame={frame} tick={tick} phase={i * 5} flip={x.dir === 1} />
            : !on ? null
            : x.kind === 'isik' ? <Lamp frame={frame} tick={tick} phase={i * 3} />
            : [0, 1, 2].map((k) => <Smoke key={k} frame={frame} tick={tick} phase={i * 4 + k * (x.kind === 'duman' ? 8 : 2)} spark={x.kind === 'kivilcim'} />)}
        </Fixed>
      ))}
      {room.lines.map((l, i) => <Line key={i} line={l} name={`urun-${f.sector}`} frame={frame} scale={room.scale} speed={speed} spacing={spacing} />)}
      {room.loop && room.loop.length > 1 ? <Forklift pts={room.loop} frame={frame} scale={room.scale} on={on} /> : null}
      {room.front ? <Image source={ROOM_ART[`${name}-on`]} contentFit="cover" style={[StyleSheet.absoluteFill, { zIndex: 2000 }]} pointerEvents="none" /> : null}
    </RoomView>
  );
}

const st = StyleSheet.create({
  at: { position: 'absolute', left: 0, top: 0, width: 0, height: 0 },
});
