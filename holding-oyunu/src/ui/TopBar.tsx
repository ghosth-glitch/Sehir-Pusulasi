import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { clockText, dayPart, SPEED_MS } from '@/clock';
import { DAYS_PER_MONTH, REGIMES } from '@/game/data';
import { DISTRESS_LIMIT } from '@/game/engine';
import { date, tl, usd } from '@/game/format';
import { netWorth, netWorthUsd } from '@/game/wealth';
import { PACES, useReduced, useSettings } from '@/settings';
import { buzz, play } from '@/sound';
import { useGame, useGameState, type Speed } from '@/store';

import { FlyingCash } from './fx/FlyingCash';
import { AnimatedNumber, Bounce, Pulse } from './fx/motion';
import { Row, Sym } from './kit';
import { C, F } from './theme';
import { Detail, Ticker, usePanel } from './TopPanel';
import { TutorialTarget } from './Tutorial';

const SPEEDS: { v: Speed; icon: string; label: string }[] = [
  { v: 0, icon: 'pause', label: 'Duraklat' },
  { v: 1, icon: 'play', label: 'Normal hız' },
  { v: 2, icon: 'fast-forward', label: 'Hızlı' },
  { v: 3, icon: 'skip-forward', label: 'Çok hızlı' },
];
const CALM = ['#14504C', C.petrol, C.petrolDeep] as const;
const DEBT = ['#7E241D', '#5A1A17', '#32100F'] as const;
const CRISIS = ['#5A4310', '#2F3A25', C.petrolDeep] as const;

/** Ay şeridi gün boyunca kesintisiz ilerler: zamanın aktığı gözle görülür */
function MonthFill({ day, speed, color }: { day: number; speed: Speed; color: string }) {
  const pace = useSettings((x) => x.pace);
  const reduced = useReduced();
  const from = (day % DAYS_PER_MONTH) / DAYS_PER_MONTH;
  const t = useSharedValue(from);
  useEffect(() => {
    const part = dayPart();
    t.set(from + part / DAYS_PER_MONTH);
    if (speed && !reduced) t.set(withTiming(from + 1 / DAYS_PER_MONTH, { duration: SPEED_MS[speed] * PACES[pace] * (1 - part), easing: Easing.linear }));
    return () => cancelAnimation(t);
  }, [from, speed, pace, reduced, t]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: `${(t.get() - 1) * 100}%` }] }));
  return <Animated.View style={[st.monthFill, { backgroundColor: color }, style]} />;
}

/** Oyun içi saat; yalnızca kendini yeniler */
function Clock() {
  const [text, setText] = useState(() => clockText(dayPart()));
  useEffect(() => {
    const t = setInterval(() => setText(clockText(dayPart())), 250);
    return () => clearInterval(t);
  }, []);
  return <>{text}</>;
}

export function TopBar({ back, settings = true }: { back?: string; settings?: boolean }) {
  const s = useGameState();
  const speed = useGame((x) => x.speed);
  const setSpeed = useGame((x) => x.setSpeed);
  const { top } = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { open, toggle } = usePanel();
  const debt = s.cash < 0;
  const crisis = s.macro.regime === 'kriz';
  return (
    <LinearGradient colors={debt ? DEBT : crisis ? CRISIS : CALM} style={[st.bar, { paddingTop: top + 8 }]}>
      <View style={st.inner}>
        {back ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Geri"
            onPress={() => {
              play('dokunus');
              if (router.canGoBack()) router.back();
              else router.replace('/');
            }}
            style={st.back}
          >
            <Sym name="arrow-left" size={22} color={C.sign} />
            <Text numberOfLines={1} style={st.backText}>{back}</Text>
          </Pressable>
        ) : null}
        <Row style={{ gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text style={st.caption}>Kasa</Text>
            <AnimatedNumber value={s.cash} format={tl} style={[st.cash, debt && { color: C.downOnDark }]} />
            <FlyingCash />
          </View>
          <View style={{ alignItems: 'flex-end', flexShrink: 1 }}>
            <Text style={st.caption}>Net servet</Text>
            <AnimatedNumber value={netWorthUsd(s)} format={usd} style={st.worth} />
            <Text numberOfLines={1} style={st.caption}>{tl(netWorth(s))}</Text>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={open ? 'Ayrıntıyı kapat' : 'Ayrıntıyı aç'} accessibilityState={{ expanded: open }} onPress={() => { play('dokunus'); toggle(); }} style={({ pressed }) => [st.gear, pressed && { opacity: 0.6 }]}>
            <Sym name={open ? 'chevron-up' : 'chevron-down'} size={28} color={C.sign} />
          </Pressable>
          {settings ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Ayarlar" onPress={() => { play('dokunus'); router.push('/ayarlar'); }} style={({ pressed }) => [st.gear, pressed && { opacity: 0.6 }]}>
              <Sym name="cog" size={22} color={C.onPetrol} />
            </Pressable>
          ) : null}
        </Row>
        <Row style={{ justifyContent: 'space-between', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={st.date}>{date(s.day)}</Text>
            {debt ? (
              <Pulse><Text numberOfLines={1} style={[st.caption, { color: C.downOnDark }]}>Hacze {Math.max(0, DISTRESS_LIMIT - s.distressDays)} gün</Text></Pulse>
            ) : crisis ? (
              <Pulse><Text numberOfLines={1} style={[st.caption, { color: C.sign }]}>Ekonomik kriz</Text></Pulse>
            ) : (
              <Text numberOfLines={1} style={st.caption}><Clock /> · {REGIMES[s.macro.regime].label}</Text>
            )}
          </View>
          <TutorialTarget id="hiz"><Row style={st.speeds}>
            {SPEEDS.map((x) => {
              const on = speed === x.v;
              return (
                <Pressable
                  key={x.v}
                  accessibilityRole="button"
                  accessibilityLabel={x.label}
                  accessibilityState={{ selected: on }}
                  onPress={() => {
                    buzz();
                    play('dokunus');
                    setSpeed(x.v);
                  }}
                  style={[st.speed, on && st.speedOn]}
                >
                  <Bounce beat={on}><Sym name={x.icon} size={20} color={on ? C.ink : C.onPetrol} /></Bounce>
                </Pressable>
              );
            })}
          </Row></TutorialTarget>
        </Row>
        <Ticker s={s} />
        {open ? <Detail s={s} width={Math.min(592, width - 28)} /> : null}
      </View>
      {/* Ayın ilerleyişi: şerit dolunca ay kapanır, vergi ve bilanço işlenir */}
      <View style={st.month} accessible={false}>
        <MonthFill day={s.day} speed={speed} color={debt ? C.downOnDark : C.sign} />
      </View>
    </LinearGradient>
  );
}

const st = StyleSheet.create({
  bar: { paddingHorizontal: 14, zIndex: 2, boxShadow: '0px 4px 14px rgba(6, 34, 32, 0.28)' },
  inner: { width: '100%', maxWidth: 592, alignSelf: 'center', gap: 6, paddingBottom: 9 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, alignSelf: 'flex-start', maxWidth: '100%', paddingRight: 16 },
  backText: { fontFamily: F.head, fontSize: 19, color: C.sign, flexShrink: 1 },
  caption: { fontFamily: F.medium, fontSize: 13, lineHeight: 17, color: C.onPetrol },
  cash: { fontFamily: F.bold, fontSize: 36, lineHeight: 40, color: '#fff', fontVariant: ['tabular-nums'] },
  worth: { fontFamily: F.head, fontSize: 21, lineHeight: 25, color: C.sign, fontVariant: ['tabular-nums'] },
  date: { fontFamily: F.head, fontSize: 18, lineHeight: 22, color: '#fff', fontVariant: ['tabular-nums'] },
  gear: { width: 44, height: 44, marginRight: -8, alignItems: 'center', justifyContent: 'center' },
  speeds: { backgroundColor: 'rgba(0, 0, 0, 0.28)', borderRadius: 10, padding: 2 },
  speed: { width: 44, height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  speedOn: { backgroundColor: C.sign, borderBottomWidth: 3, borderBottomColor: C.signEdge },
  month: { height: 3, overflow: 'hidden', marginHorizontal: -14, backgroundColor: 'rgba(255, 255, 255, 0.10)' },
  monthFill: { height: 3, width: '100%' },
});
