import { Image } from 'expo-image';
import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';

import { ROOM_CROP, SPRITE_ART } from './roomArt';
import { SHEETS, type Dir } from './rooms';

/** Sahnenin ekrandaki ölçüsü */
export interface Frame {
  w: number;
  h: number;
  /** Bir dünya biriminin ekrandaki genişliği (px) */
  unit: number;
}

/** Bütün sprite karelerini süren ortak sayaç: saniyede `fps` artar */
export function useTicker(on: boolean, fps = 10): SharedValue<number> {
  const t = useSharedValue(0);
  useEffect(() => {
    if (!on) return;
    t.set(0);
    t.set(withRepeat(withTiming(240, { duration: (240 / fps) * 1000, easing: Easing.linear }), -1));
    return () => cancelAnimation(t);
  }, [on, fps, t]);
  return t;
}

/** Yöne göre dosya: 0 ve 1 öne (-a), 2 ve 3 arkaya (-y) bakar; 1 ve 2 aynadır */
export const facing = (dir: Dir) => ({ side: dir === 0 || dir === 1 ? 'a' : 'y', flip: dir === 1 || dir === 2 });

export function spriteBox(name: string, frame: Frame) {
  const s = SHEETS[name];
  if (!s || !SPRITE_ART[name]) return null;
  const k = frame.unit / s.upp;
  return { ...s, w: s.w * k, h: s.h * k };
}

/** Yatay şeritten tek kare gösterir; taban noktası kapsayıcının (0,0) köşesine oturur */
export function Strip({ name, frame, tick, phase = 0, flip = false }: { name: string; frame: Frame; tick?: SharedValue<number>; phase?: number; flip?: boolean }) {
  const b = spriteBox(name, frame);
  const n = b?.n ?? 1;
  const w = b?.w ?? 0;
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: tick ? -w * (Math.floor(tick.get() + phase) % n) : 0 }] }));
  if (!b) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: -b.w * (flip ? 1 - b.ax : b.ax), top: -b.h * b.ay, width: b.w, height: b.h, overflow: 'hidden', transform: [{ scaleX: flip ? -1 : 1 }] }}>
      <Animated.View style={[{ width: b.w * n, height: b.h }, slide]}>
        <Image source={SPRITE_ART[name]} allowDownscaling={false} contentFit="fill" style={{ width: b.w * n, height: b.h }} />
      </Animated.View>
    </View>
  );
}

/** Sahnede sabit duran öğe; aşağıdaki öndedir */
export function Fixed({ p, frame, lift = 0, children }: { p: [number, number]; frame: Frame; lift?: number; children: ReactNode }) {
  return <View pointerEvents="none" style={{ position: 'absolute', left: p[0] * frame.w, top: p[1] * frame.h - lift, width: 0, height: 0, zIndex: Math.round(p[1] * 1000) }}>{children}</View>;
}

/** Oda çerçevesi: görselin boş üst ve alt kenarını kırpar, içindekiler görsel koordinatlarında kalır */
export function RoomView({ name, frame, label, overlay, children }: { name: string; frame: Frame; label: string; overlay?: ReactNode; children: ReactNode }) {
  const [top, bottom] = ROOM_CROP[name] ?? [0, 1];
  return (
    <View style={{ width: frame.w, height: frame.h * (Math.min(bottom, 0.95) - top), overflow: 'hidden', backgroundColor: '#0F4442' }} accessible accessibilityRole="image" accessibilityLabel={label}>
      <View style={{ position: 'absolute', left: 0, top: -frame.h * top, width: frame.w, height: frame.h }}>{children}</View>
      {overlay ? <View style={{ position: 'absolute', left: 10, bottom: 10, zIndex: 3000 }}>{overlay}</View> : null}
    </View>
  );
}
