import * as Haptics from 'expo-haptics';
import { Stack } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';

import { CPR_RATE, CPR_RATIO } from '@/content/cpr';
import { colors, spacing } from '@/core/theme';
import { Button, Callout, P, Screen, Small } from '@/core/ui';
import { pad } from '@/domain/time';

/**
 * Göğüs basısı ritim pratiği: dakikada 110 vuruş görsel+titreşim metronomu,
 * 15 bası sonrası 2 soluk molası (yaklaşık 2 sn/soluk).
 */
export default function CprPractice() {
  const [running, setRunning] = useState(false);
  const [count, setCount] = useState(0);
  const [phase, setPhase] = useState<'bas' | 'soluk'>('bas');
  const [cycles, setCycles] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [scale] = useState(() => new Animated.Value(1));
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startedAt = useRef(0);

  useEffect(() => {
    if (!running) return;
    const tick = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt.current) / 1000)), 500);
    return () => clearInterval(tick);
  }, [running]);

  useEffect(() => {
    if (!running) return;
    const interval = 60000 / CPR_RATE;
    let c = 0;
    const beat = () => {
      c++;
      setCount(c);
      Animated.sequence([
        Animated.timing(scale, { toValue: 0.82, duration: interval * 0.35, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(scale, { toValue: 1, duration: interval * 0.45, useNativeDriver: Platform.OS !== 'web' }),
      ]).start();
      if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
      if (c >= CPR_RATIO.compressions) {
        setPhase('soluk');
        timer.current = setTimeout(() => {
          c = 0;
          setCount(0);
          setPhase('bas');
          setCycles((x) => x + 1);
          timer.current = setTimeout(beat, interval);
        }, CPR_RATIO.breaths * 1500);
      } else {
        timer.current = setTimeout(beat, interval);
      }
    };
    timer.current = setTimeout(beat, 300);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [running, scale]);

  const toggle = () => {
    if (!running) {
      startedAt.current = Date.now();
      setCycles(0);
      setCount(0);
      setPhase('bas');
      setElapsed(0);
    }
    setRunning(!running);
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Bası ritmi pratiği' }} />
      <Callout tone="info">Bir yastık veya CPR mankeni üzerinde, ritme eşlik ederek bası yapın. Her basıdan sonra göğsün tam geri gelmesine izin verin.</Callout>
      <View style={styles.center}>
        <Animated.View style={[styles.circle, phase === 'soluk' && { backgroundColor: colors.blue }, { transform: [{ scale }] }]}>
          <Text style={styles.big}>{phase === 'bas' ? count || '–' : '2 SOLUK'}</Text>
          <Text style={styles.small}>{phase === 'bas' ? `/ ${CPR_RATIO.compressions} bası` : 'Ambu / ağızdan'}</Text>
        </Animated.View>
        <P style={{ textAlign: 'center' }}>
          Döngü: {cycles} · Süre: {pad(Math.floor(elapsed / 60))}:{pad(elapsed % 60)}
        </P>
        {cycles > 0 && cycles % 10 === 0 && running ? <Small>~2 dakika oldu: ikinci kişi varsa görev değiştirin.</Small> : null}
      </View>
      <Button title={running ? 'Durdur' : 'Başlat'} icon={running ? 'stop' : 'play'} variant={running ? 'danger' : 'primary'} size="lg" onPress={toggle} />
      <Small style={{ textAlign: 'center' }}>Hız: dakikada {CPR_RATE} · Oran {CPR_RATIO.compressions}:{CPR_RATIO.breaths}</Small>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', gap: spacing.md, marginVertical: spacing.xl },
  circle: { width: 220, height: 220, borderRadius: 110, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center' },
  big: { color: colors.white, fontSize: 56, fontWeight: '900' },
  small: { color: colors.white, fontSize: 14, fontWeight: '600' },
});
