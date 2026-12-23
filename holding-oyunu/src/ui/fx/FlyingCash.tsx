import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { signedTl } from '@/game/format';

import { C, F } from '../theme';
import { useFx } from './bus';

/** Hamle sonrası kasanın yanından yükselen +₺ / −₺ */
export function FlyingCash() {
  const flash = useFx((s) => s.flash);
  return flash ? <Fly key={flash.id} amount={flash.amount} at={flash.id} /> : null;
}

const born = new Map<number, number>();

function Fly({ amount, at }: { amount: number; at: number }) {
  const t = useSharedValue(1);
  useEffect(() => {
    // Birden çok üst çubuk açık olabilir; eski gösterge yeni açılan ekranda tekrar oynamasın
    const now = Date.now();
    const first = born.get(at) ?? now;
    if (!born.has(at)) {
      born.clear();
      born.set(at, now);
    }
    if (now - first > 300) return;
    t.set(0);
    t.set(withTiming(1, { duration: 1300 }));
  }, [at, t]);
  const anim = useAnimatedStyle(() => {
    const x = t.get();
    return { opacity: x >= 1 ? 0 : x < 0.12 ? x / 0.12 : x > 0.6 ? (1 - x) / 0.4 : 1, transform: [{ translateY: 14 - 26 * (1 - (1 - x) ** 3) }] };
  });
  return (
    <Animated.View pointerEvents="none" style={[st.fly, anim]} accessible={false}>
      <Text numberOfLines={1} style={[st.text, { color: amount > 0 ? C.upOnDark : C.downOnDark }]}>{signedTl(amount)}</Text>
    </Animated.View>
  );
}

const st = StyleSheet.create({
  fly: { position: 'absolute', left: 46, top: -4, width: 160 },
  text: { fontFamily: F.bold, fontSize: 19, fontVariant: ['tabular-nums'] },
});
