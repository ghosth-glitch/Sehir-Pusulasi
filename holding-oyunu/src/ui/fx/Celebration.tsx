import { Image } from 'expo-image';
import { useEffect, useMemo } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { SectorId } from '@/game/types';
import { useReduced } from '@/settings';
import { useGame } from '@/store';

import { Art } from '../art';
import { Row, Sym, T } from '../kit';
import { ROOM_ART } from '../sim/roomArt';
import { Scene } from '../Scene';
import { C, F } from '../theme';
import { useFx, type Party } from './bus';
import { Pop } from './motion';

const COLORS = [C.sign, '#FFFFFF', '#2E9C84', '#E8574A', '#FFE08A'];

interface Bit { x: number; delay: number; drift: number; spin: number; size: number; color: string; fall: number }

/** Tek ortak zaman değeriyle sürülen konfeti: parça başına ayrı zamanlayıcı yok */
export function Confetti({ count = 34 }: { count?: number }) {
  const { width, height } = useWindowDimensions();
  const t = useSharedValue(0);
  const bits = useMemo<Bit[]>(
    () => Array.from({ length: count }, (_, i) => {
      const r = (k: number) => Math.abs(Math.sin((i + 1) * k * 12.9898) * 43758.5453) % 1;
      return { x: r(1), delay: r(2) * 0.25, drift: (r(3) - 0.5) * 120, spin: 360 + r(4) * 900, size: 7 + r(5) * 7, color: COLORS[i % COLORS.length], fall: 0.75 + r(6) * 0.4 };
    }),
    [count],
  );
  useEffect(() => {
    t.set(withTiming(1, { duration: 3000, easing: Easing.linear }));
  }, [t]);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      {bits.map((b, i) => <Piece key={i} b={b} t={t} w={width} h={height} />)}
    </View>
  );
}

function Piece({ b, t, w, h }: { b: Bit; t: SharedValue<number>; w: number; h: number }) {
  const anim = useAnimatedStyle(() => {
    const x = Math.max(0, Math.min(1, (t.get() - b.delay) / (1 - b.delay)));
    return {
      opacity: x <= 0 ? 0 : x > 0.8 ? (1 - x) / 0.2 : 1,
      transform: [
        { translateX: b.x * w + b.drift * Math.sin(x * 5) },
        { translateY: -30 + (h + 40) * b.fall * (0.35 * x + 0.65 * x * x) },
        { rotate: `${x * b.spin}deg` },
        { scaleX: Math.cos(x * 14 + b.x * 6) },
      ],
    };
  });
  return <Animated.View style={[{ position: 'absolute', left: 0, top: 0, width: b.size, height: b.size * 1.5, borderRadius: 1.5, backgroundColor: b.color }, anim]} />;
}

/** Ödülün arkasında yavaşça dönen ışık huzmeleri */
function Rays() {
  const r = useSharedValue(0);
  const reduced = useReduced();
  useEffect(() => {
    if (!reduced) r.set(withRepeat(withTiming(360, { duration: 26000, easing: Easing.linear }), -1));
  }, [r, reduced]);
  const anim = useAnimatedStyle(() => ({ transform: [{ rotate: `${r.get()}deg` }] }));
  return (
    <Animated.View pointerEvents="none" style={[st.rays, anim]}>
      {[0, 30, 60, 90, 120, 150].map((a) => <View key={a} style={[st.ray, { transform: [{ rotate: `${a}deg` }] }]} />)}
    </Animated.View>
  );
}

export function Celebration() {
  const party = useFx((s) => s.parties[0]);
  const done = useFx((s) => s.done);
  // Karar kartı açıkken kutlama sırasını bekler
  const waiting = useGame((s) => !!s.game?.pending || !!s.game?.bankrupt || !!s.game?.yearReport);
  const show = party && !waiting ? party : null;
  const id = show?.id;
  const kind = show?.kind;
  useEffect(() => {
    if (id === undefined) return;
    const t = setTimeout(() => done(id), kind === 'hedef' ? 2600 : 4200);
    return () => clearTimeout(t);
  }, [id, kind, done]);
  if (!show) return null;
  return show.kind === 'hedef' ? <Banner key={show.id} p={show} onDone={() => done(show.id)} /> : <Big key={show.id} p={show} onDone={() => done(show.id)} />;
}

function Banner({ p, onDone }: { p: Party; onDone: () => void }) {
  const { top } = useSafeAreaInsets();
  const reduced = useReduced();
  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      {reduced ? null : <Confetti count={16} />}
      <Pop from={-60} style={[st.bannerWrap, { top: top + 188 }]}>
        <Pressable accessibilityLiveRegion="polite" onPress={onDone} style={st.banner}>
          <Art name={p.art} fallback={p.icon} size={46} />
          <View style={{ flex: 1 }}>
            <T v="small" c={C.ink}>{p.body}</T>
            <T v="title">{p.title}</T>
          </View>
          <Sym name="check-circle" size={26} color={C.petrol} />
        </Pressable>
      </Pop>
    </View>
  );
}

/** Aşama atlamada yeni tesisin kendisi, diğerlerinde madalya */
function Prize({ p }: { p: Party }) {
  const [kind, sector, stage] = p.art.split(':');
  if (kind === 'oda') return <View style={[st.site, { width: 280 }]}><Image source={ROOM_ART[`${sector}-m${stage}`]} contentFit="cover" style={{ width: '100%', aspectRatio: 0.98 }} /></View>;
  if (kind !== 'sahne') return <View style={st.medal}><Art name={p.art} fallback={p.icon} size={150} /></View>;
  return <View style={st.site}><Scene sector={sector as SectorId} stage={Number(stage)} name="" running exporting={false} /></View>;
}

function Big({ p, onDone }: { p: Party; onDone: () => void }) {
  const o = useSharedValue(0);
  const reduced = useReduced();
  useEffect(() => {
    o.set(withDelay(0, withTiming(1, { duration: 220 })));
  }, [o]);
  const shade = useAnimatedStyle(() => ({ opacity: o.get() }));
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { overflow: 'hidden' }, shade]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${p.title}. ${p.body} Kapat`} onPress={onDone} style={st.big}>
        <View style={st.prize}>
          <Rays />
          <Pop from={0} scale={0.3} delay={80}>
            <Prize p={p} />
          </Pop>
        </View>
        <Pop delay={220} style={{ alignItems: 'center', gap: 8, paddingHorizontal: 24 }}>
          <T style={st.bigTitle}>{p.title}</T>
          <T c="#fff" style={{ fontSize: 17, lineHeight: 24, textAlign: 'center' }}>{p.body}</T>
        </Pop>
        <Pop delay={900}><Row style={{ gap: 6, marginTop: 18 }}><T v="small" c={C.onPetrol}>Devam etmek için dokun</T></Row></Pop>
      </Pressable>
      {reduced ? null : <Confetti />}
    </Animated.View>
  );
}

const st = StyleSheet.create({
  bannerWrap: { position: 'absolute', left: 12, right: 12, alignItems: 'center' },
  banner: { width: '100%', maxWidth: 480, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.sign, borderRadius: 12, padding: 12, borderBottomWidth: 4, borderBottomColor: C.signEdge, boxShadow: '0px 10px 26px rgba(4, 26, 24, 0.35)' },
  big: { flex: 1, backgroundColor: 'rgba(6, 34, 32, 0.93)', alignItems: 'center', justifyContent: 'center' },
  prize: { width: 260, height: 260, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  rays: { position: 'absolute', width: 260, height: 260 },
  ray: { position: 'absolute', left: 118, top: -40, width: 24, height: 340, backgroundColor: C.sign, opacity: 0.13 },
  medal: { width: 184, height: 184, borderRadius: 92, backgroundColor: C.sign, borderWidth: 6, borderColor: '#FFE08A', alignItems: 'center', justifyContent: 'center', boxShadow: '0px 12px 30px rgba(0, 0, 0, 0.4)' },
  site: { width: 316, borderRadius: 18, overflow: 'hidden', borderWidth: 5, borderColor: C.sign, boxShadow: '0px 16px 36px rgba(0, 0, 0, 0.5)' },
  bigTitle: { fontFamily: F.bold, fontSize: 40, lineHeight: 43, color: C.sign, textAlign: 'center' },
});
