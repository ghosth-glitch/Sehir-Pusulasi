import { router, usePathname, type Href } from 'expo-router';
import { createContext, use, useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Keyboard, Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { cancelAnimation, FadeInDown, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';

import { settled, TUTORIAL } from '@/game/tutorial';
import { useReduced } from '@/settings';
import { useGame } from '@/store';

import { Art } from './art';
import { Pop } from './fx/motion';
import { Btn, Row, T } from './kit';
import { C } from './theme';

/** Şu an vurgulanan öğenin kimliği */
const useTarget = create<{ id: string | null }>(() => ({ id: null }));
/** Yönlendirme yalnız adım değişince çalışsın; bulunulan ekran etkiyi yeniden tetiklemesin */
const usePathNow = create<{ path: string }>(() => ({ path: '/' }));
const TAB_PATHS = ['/', '/piyasa', '/banka', '/devlet', '/haberler', '/zirve'];

/* ------------------------------------------------------------ Kaydırma */

interface Guide {
  scroll: RefObject<ComponentRef<typeof ScrollView> | null>;
  content: RefObject<ComponentRef<typeof View> | null>;
}
const GuideContext = createContext<Guide | null>(null);

/** kit'teki Screen gibi, ama öğretici hedefini kendiliğinden görünür yere kaydırır */
export function GuideScreen({ children }: { children: ReactNode }) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const content = useRef<ComponentRef<typeof View>>(null);
  // Kimliği sabit kalmalı: her gün yenilenirse kaydırma sayacı baştan başlar
  const guide = useMemo(() => ({ scroll, content }), []);
  const guided = useGame((s) => (s.game?.tutorial ?? null) !== null);
  return (
    <GuideContext value={guide}>
      <ScrollView ref={scroll} style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={[st.screen, guided && { paddingBottom: 260 }]} keyboardShouldPersistTaps="handled">
        <View ref={content} collapsable={false}><Pop from={18} scale={1} style={{ gap: 20 }}>{children}</Pop></View>
      </ScrollView>
    </GuideContext>
  );
}

/* -------------------------------------------------------------- Hedef */

/** Öğreticinin göstereceği öğeyi sarar; sırası gelince nabız atan bir halka çizer */
export function TutorialTarget({ id, children, style, radius = 12, inset = 5 }: { id: string; children: ReactNode; style?: StyleProp<ViewStyle>; radius?: number; inset?: number }) {
  const active = useTarget((s) => s.id === id);
  const guide = use(GuideContext);
  const box = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    if (!active || !guide) return;
    // Ekran geçişi ve yerleşim bitsin, sonra ölç
    const t = setTimeout(() => {
      guide.content.current?.measureInWindow((_x, top) => {
        box.current?.measureInWindow((_bx, y) => guide.scroll.current?.scrollTo({ y: Math.max(0, y - top - 40), animated: true }));
      });
    }, 420);
    return () => clearTimeout(t);
  }, [active, guide]);
  return (
    <View ref={box} collapsable={false} style={style}>
      {children}
      {active ? <Ring radius={radius} inset={inset} /> : null}
    </View>
  );
}

/** Ekrana gelince bulunduğu yeri üste kaydırır (açılan kartlar için) */
export function ScrollHere() {
  const guide = use(GuideContext);
  const mark = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    const t = setTimeout(() => {
      guide?.content.current?.measureInWindow((_x, top) => {
        mark.current?.measureInWindow((_mx, y) => guide.scroll.current?.scrollTo({ y: Math.max(0, y - top + 4), animated: true }));
      });
    }, 60);
    return () => clearTimeout(t);
  }, [guide]);
  return <View ref={mark} collapsable={false} />;
}

function Ring({ radius, inset }: { radius: number; inset: number }) {
  const p = useSharedValue(0);
  const reduced = useReduced();
  useEffect(() => {
    if (reduced) return;
    p.set(withRepeat(withTiming(1, { duration: 1100 }), -1));
    return () => cancelAnimation(p);
  }, [p, reduced]);
  const wave = useAnimatedStyle(() => ({ opacity: 0.8 * (1 - p.get()), transform: [{ scale: 1 + p.get() * 0.05 }] }));
  const edge = { top: -inset, left: -inset, right: -inset, bottom: -inset, borderRadius: radius + inset };
  return (
    <>
      <View style={[st.ring, edge]} />
      {reduced ? null : <Animated.View style={[st.ring, edge, { borderWidth: 6 }, wave]} />}
    </>
  );
}

/* -------------------------------------------------------------- Balon */

export function Tutorial() {
  const path = usePathname();
  const game = useGame((s) => s.game);
  useEffect(() => usePathNow.setState({ path }), [path]);
  const go = useGame((s) => s.stepTutorial);
  const { bottom } = useSafeAreaInsets();
  const index = game?.tutorial ?? null;
  const step = index === null ? undefined : TUTORIAL[index];
  const busy = !game || game.pending !== null || game.yearReport !== null || game.bankrupt;
  const target = step && !busy ? step.target(path) : null;
  const finished = !!step && !!game && !busy && !!step.done?.(game, path);

  useEffect(() => {
    useTarget.setState({ id: target });
    return () => useTarget.setState({ id: null });
  }, [target]);
  const next = index === null || index + 1 >= TUTORIAL.length ? null : index + 1;
  useEffect(() => {
    if (!finished) return;
    const t = setTimeout(() => go(next), 500);
    return () => clearTimeout(t);
  }, [finished, next, go]);

  // Adım başka bir ekranda geçiyorsa oyuncuyu oraya kendiliğinden götür
  const goal = step && !busy && game ? (step.go?.(game) ?? null) : null;
  useEffect(() => {
    if (!goal || goal === usePathNow.getState().path) return;
    const t = setTimeout(() => {
      const { game: now } = useGame.getState();
      if (now && now.tutorial !== null && settled(TUTORIAL[now.tutorial], now, usePathNow.getState().path)) return;
      if (TAB_PATHS.includes(goal)) router.dismissTo(goal as Href);
      else router.navigate(goal as Href);
    }, 650);
    return () => clearTimeout(t);
  }, [index, goal]);

  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const subs = [Keyboard.addListener('keyboardDidShow', () => setTyping(true)), Keyboard.addListener('keyboardDidHide', () => setTyping(false))];
    return () => subs.forEach((x) => x.remove());
  }, []);

  if (!step || index === null || busy || typing) return null;
  const here = step.readOn === '' || path === step.readOn || (!!step.readOn && path.startsWith(`${step.readOn}/`));
  return (
    <View style={[st.dock, { bottom: bottom + (TAB_PATHS.includes(path) ? 80 : 10) }]}>
      <Animated.View key={step.id} entering={FadeInDown.duration(260)} style={st.bubble} accessibilityLiveRegion="polite">
        <Row style={{ gap: 10, alignItems: 'flex-start' }}>
          <View style={st.face}><Art name={finished || index === 0 ? 'mentor-mutlu' : 'mentor'} size={104} fallback="account-tie-woman" /></View>
          <View style={{ flex: 1, gap: 2 }}>
            <T v="title" c={C.sign}>{finished ? 'Güzel!' : step.title}</T>
            <T c="#fff" style={{ fontSize: 15, lineHeight: 20 }}>{here && step.arrived ? step.arrived : step.text}</T>
          </View>
        </Row>
        <Row style={{ justifyContent: 'space-between', gap: 8 }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Öğreticiyi atla" onPress={() => go(null)} style={st.skip}>
            <T v="label" c={C.onPetrol}>Atla</T>
          </Pressable>
          <Row style={{ gap: 4, flexShrink: 1 }}>
            {TUTORIAL.map((x, i) => <View key={x.id} style={[st.dot, i === index && { width: 14, backgroundColor: C.sign }, i < index && { backgroundColor: C.sign }]} />)}
          </Row>
          {step.readOn !== undefined && here ? <Btn small label={step.button ?? 'Anladım'} onPress={() => go(next)} /> : (
            <Pressable accessibilityRole="button" accessibilityLabel="Bu adımı geç" disabled={step.id === 'dukkan'} onPress={() => go(next)} style={st.skip}>
              <T v="label" c={C.sign}>{step.id === 'dukkan' ? '' : 'Sonraki'}</T>
            </Pressable>
          )}
        </Row>
      </Animated.View>
    </View>
  );
}

const st = StyleSheet.create({
  screen: { padding: 14, paddingBottom: 40, width: '100%', maxWidth: 620, alignSelf: 'center' },
  ring: { position: 'absolute', borderWidth: 3, borderColor: '#F08A00', pointerEvents: 'none' },
  dock: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: 10, pointerEvents: 'box-none' },
  bubble: { width: '100%', maxWidth: 560, backgroundColor: '#0A302E', borderRadius: 16, padding: 12, gap: 6, borderWidth: 1.5, borderColor: C.sign, boxShadow: '0px 8px 24px rgba(0,0,0,0.35)' },
  face: { width: 78, height: 88, alignItems: 'center', justifyContent: 'flex-end', marginTop: -22, marginLeft: -4 },
  skip: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(207,227,222,0.35)' },
});
