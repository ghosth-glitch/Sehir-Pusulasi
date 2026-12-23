import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { REGIMES } from '@/game/data';
import { date, tl, usd } from '@/game/format';
import { netWorth, netWorthUsd } from '@/game/wealth';
import { useGame, useGameState, type Speed } from '@/store';

import { Row, Sym } from './kit';
import { C, F } from './theme';

const SPEEDS: { v: Speed; icon: string; label: string }[] = [
  { v: 0, icon: 'pause', label: 'Duraklat' },
  { v: 1, icon: 'play', label: 'Normal hız' },
  { v: 2, icon: 'fast-forward', label: 'Hızlı' },
  { v: 3, icon: 'skip-forward', label: 'Çok hızlı' },
];

export function TopBar({ back }: { back?: string }) {
  const s = useGameState();
  const speed = useGame((x) => x.speed);
  const setSpeed = useGame((x) => x.setSpeed);
  const { top } = useSafeAreaInsets();
  return (
    <View style={[st.bar, { paddingTop: top + 8 }]}>
      <View style={st.inner}>
        {back ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Geri" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} style={st.back}>
            <Sym name="arrow-left" size={22} color={C.sign} />
            <Text numberOfLines={1} style={st.backText}>{back}</Text>
          </Pressable>
        ) : null}
        <Row style={{ justifyContent: 'space-between', gap: 10 }}>
          <View style={{ flexShrink: 1 }}>
            <Text style={st.caption}>Kasa</Text>
            <Text numberOfLines={1} adjustsFontSizeToFit style={[st.cash, s.cash < 0 && { color: C.downOnDark }]}>{tl(s.cash)}</Text>
          </View>
          <View style={{ alignItems: 'flex-end', flexShrink: 1 }}>
            <Text style={st.caption}>Net servet</Text>
            <Text numberOfLines={1} style={st.worth}>{usd(netWorthUsd(s))}</Text>
            <Text numberOfLines={1} style={st.caption}>{tl(netWorth(s))}</Text>
          </View>
        </Row>
        <Row style={{ justifyContent: 'space-between', gap: 10 }}>
          <View style={{ flexShrink: 1 }}>
            <Text numberOfLines={1} style={st.date}>{date(s.day)}</Text>
            <Text numberOfLines={1} style={st.caption}>Ekonomi: {REGIMES[s.macro.regime].label}</Text>
          </View>
          <Row style={st.speeds}>
            {SPEEDS.map((x) => (
              <Pressable key={x.v} accessibilityRole="button" accessibilityLabel={x.label} accessibilityState={{ selected: speed === x.v }} onPress={() => setSpeed(x.v)} style={[st.speed, speed === x.v && { backgroundColor: C.sign }]}>
                <Sym name={x.icon} size={20} color={speed === x.v ? C.ink : C.onPetrol} />
              </Pressable>
            ))}
          </Row>
        </Row>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  bar: { backgroundColor: C.petrol, paddingHorizontal: 14, paddingBottom: 10 },
  inner: { width: '100%', maxWidth: 592, alignSelf: 'center', gap: 6 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 40 },
  backText: { fontFamily: F.head, fontSize: 19, color: C.sign, flexShrink: 1 },
  caption: { fontFamily: F.medium, fontSize: 13, lineHeight: 17, color: C.onPetrol },
  cash: { fontFamily: F.bold, fontSize: 34, lineHeight: 38, color: '#fff', fontVariant: ['tabular-nums'] },
  worth: { fontFamily: F.head, fontSize: 21, lineHeight: 25, color: C.sign, fontVariant: ['tabular-nums'] },
  date: { fontFamily: F.head, fontSize: 18, lineHeight: 22, color: '#fff', fontVariant: ['tabular-nums'] },
  speeds: { backgroundColor: C.petrolLight, borderRadius: 8, padding: 2 },
  speed: { width: 44, height: 40, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
});
