import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import { Text } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { useReduced } from '@/settings';

/** Bir kez, ekrana gelirken yaylanarak belirir. */
export function Pop({ children, delay = 0, from = 24, scale = 0.94, style }: { children: ReactNode; delay?: number; from?: number; scale?: number; style?: StyleProp<ViewStyle> }) {
  const reduced = useReduced();
  const t = useSharedValue(reduced ? 1 : 0);
  const o = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    if (reduced) return;
    t.set(withDelay(delay, withSpring(1, { stiffness: 260, damping: 22, mass: 1 })));
    o.set(withDelay(delay, withTiming(1, { duration: 180 })));
  }, [delay, reduced, t, o]);
  const anim = useAnimatedStyle(() => ({ opacity: o.get(), transform: [{ translateY: (1 - t.get()) * from }, { scale: scale + (1 - scale) * t.get() }] }));
  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
}

/** `beat` her değiştiğinde kısa bir zıplama */
export function Bounce({ beat, children }: { beat: unknown; children: ReactNode }) {
  const k = useSharedValue(1);
  const reduced = useReduced();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (beat && !reduced) k.set(withSequence(withTiming(0.82, { duration: 70 }), withSpring(1, { stiffness: 420, damping: 11, mass: 0.8 })));
  }, [beat, reduced, k]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: k.get() }] }));
  return <Animated.View style={anim}>{children}</Animated.View>;
}

/** Yavaş nabız: uyarı ve canlı veri noktası için */
export function Pulse({ children, to = 0.6, ms = 800, style }: { children: ReactNode; to?: number; ms?: number; style?: StyleProp<ViewStyle> }) {
  const o = useSharedValue(1);
  const reduced = useReduced();
  useEffect(() => {
    if (reduced) return;
    o.set(withRepeat(withTiming(to, { duration: ms }), -1, true));
    return () => {
      cancelAnimation(o);
      o.set(1);
    };
  }, [reduced, ms, to, o]);
  const anim = useAnimatedStyle(() => ({ opacity: o.get() }));
  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
}

const FLOW_MS = 420;
/**
 * Akan sayı. Yalnız kendisi yeniden çizilir (en çok ~22 kare/sn). Güncellemeler
 * zaten sık geliyorsa (çok hızlı oyun) araya kare koymaz, değeri doğrudan yazar.
 */
export function AnimatedNumber({ value, format, style, lines = 1 }: { value: number; format: (x: number) => string; style?: StyleProp<TextStyle>; lines?: number }) {
  const reduced = useReduced();
  const [shown, setShown] = useState(value);
  const at = useRef({ shown: value, changed: 0 });
  useEffect(() => {
    const now = Date.now();
    const quick = now - at.current.changed < 250;
    at.current.changed = now;
    const from = at.current.shown;
    const put = (x: number) => {
      at.current.shown = x;
      setShown(x);
    };
    const start = quick || reduced || !Number.isFinite(value) ? 1 : 0;
    const timer = setInterval(() => {
      const t = start || Math.min(1, (Date.now() - now) / FLOW_MS);
      put(t >= 1 ? value : from + (value - from) * (1 - (1 - t) ** 3));
      if (t >= 1) clearInterval(timer);
    }, start ? 0 : 45);
    return () => clearInterval(timer);
  }, [value, reduced]);
  return <Text numberOfLines={lines} adjustsFontSizeToFit style={style} accessibilityLabel={format(value)}>{format(shown)}</Text>;
}
