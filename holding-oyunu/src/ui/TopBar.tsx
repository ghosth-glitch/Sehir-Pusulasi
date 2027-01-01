import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { clockText, dayPart, SPEED_MS } from '@/clock';
import { DAYS_PER_MONTH } from '@/game/data';
import { DISTRESS_LIMIT } from '@/game/engine';
import { date, tl, usd } from '@/game/format';
import { netWorthUsd } from '@/game/wealth';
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
/** Düğmeler küçük görünür, dokunma alanı parmağa yeter */
const SLOP = { top: 6, bottom: 6 };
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
    <LinearGradient colors={debt ? DEBT : crisis ? CRISIS : CALM} style={[st.bar, { paddingTop: top + 5 }]}>
      <View style={st.inner}>
        <Row style={{ gap: 6 }}>
          <View style={{ flex: 1 }}>
            {debt ? (
              <Pulse><Text numberOfLines={1} style={[st.caption, { color: C.downOnDark }]}>Hacze {Math.max(0, DISTRESS_LIMIT - s.distressDays)} gün</Text></Pulse>
            ) : crisis ? (
              <Pulse><Text numberOfLines={1} style={[st.caption, { color: C.sign }]}>{date(s.day)} · Kriz</Text></Pulse>
            ) : (
              <Text numberOfLines={1} style={st.caption}>{date(s.day)} · <Clock /></Text>
            )}
            <AnimatedNumber value={s.cash} format={tl} style={[st.cash, debt && { color: C.downOnDark }]} />
            <FlyingCash />
          </View>
          <View style={{ alignItems: 'flex-end', flexShrink: 1 }}>
            <Text style={st.caption}>Net servet</Text>
            <AnimatedNumber value={netWorthUsd(s)} format={usd} style={st.worth} />
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={open ? 'Ayrıntıyı kapat' : 'Ayrıntıyı aç'} accessibilityState={{ expanded: open }} hitSlop={SLOP} onPress={() => { play('dokunus'); toggle(); }} style={({ pressed }) => [st.icon, pressed && { opacity: 0.6 }]}>
            <Sym name={open ? 'chevron-up' : 'chevron-down'} size={24} color={C.sign} />
          </Pressable>
          {settings ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Ayarlar" hitSlop={SLOP} onPress={() => { play('dokunus'); router.push('/ayarlar'); }} style={({ pressed }) => [st.icon, pressed && { opacity: 0.6 }]}>
              <Sym name="cog" size={19} color={C.onPetrol} />
            </Pressable>
          ) : null}
        </Row>
        <Row style={{ gap: 8 }}>
          <View style={{ flex: 1 }}>
            {back ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Geri"
                hitSlop={SLOP}
                onPress={() => {
                  play('dokunus');
                  if (router.canGoBack()) router.back();
                  else router.replace('/');
                }}
                style={st.back}
              >
                <Sym name="arrow-left" size={20} color={C.sign} />
                <Text numberOfLines={1} style={st.backText}>{back}</Text>
              </Pressable>
            ) : <Ticker s={s} />}
          </View>
          <TutorialTarget id="hiz"><Row>
            {SPEEDS.map((x) => {
              const on = speed === x.v;
              return (
                <Pressable
                  key={x.v}
                  accessibilityRole="button"
                  accessibilityLabel={x.label}
                  accessibilityState={{ selected: on }}
                  hitSlop={SLOP}
                  onPress={() => {
                    buzz();
                    play('dokunus');
                    setSpeed(x.v);
                  }}
                  style={st.speed}
                >
                  <View style={[st.dot, on && { backgroundColor: C.sign }]}><Bounce beat={on}><Sym name={x.icon} size={16} color={on ? C.ink : C.onPetrol} /></Bounce></View>
                </Pressable>
              );
            })}
          </Row></TutorialTarget>
        </Row>
        {open ? <Detail s={s} width={Math.min(592, width - 28)} ticker={!!back} /> : null}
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
  inner: { width: '100%', maxWidth: 592, alignSelf: 'center', gap: 2, paddingBottom: 4 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 34, alignSelf: 'flex-start', maxWidth: '100%', paddingRight: 12 },
  backText: { fontFamily: F.head, fontSize: 17, color: C.sign, flexShrink: 1 },
  caption: { fontFamily: F.medium, fontSize: 12, lineHeight: 15, color: C.onPetrol, fontVariant: ['tabular-nums'] },
  cash: { fontFamily: F.bold, fontSize: 24, lineHeight: 27, color: '#fff', fontVariant: ['tabular-nums'] },
  worth: { fontFamily: F.head, fontSize: 18, lineHeight: 25, color: C.sign, fontVariant: ['tabular-nums'] },
  icon: { width: 34, height: 40, marginRight: -4, alignItems: 'center', justifyContent: 'center' },
  speed: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  month: { height: 3, overflow: 'hidden', marginHorizontal: -14, backgroundColor: 'rgba(255, 255, 255, 0.10)' },
  monthFill: { height: 3, width: '100%' },
});
