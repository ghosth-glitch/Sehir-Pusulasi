import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { START_CASH } from '@/game/data';
import { tl } from '@/game/format';
import { useReduced } from '@/settings';
import { useGame } from '@/store';
import { Pop } from '@/ui/fx/motion';
import { Btn, T } from '@/ui/kit';
import { Slots } from '@/ui/Slots';
import { C, F } from '@/ui/theme';

const COVER = require('../../assets/kapak.webp');
const COVER_STILL = require('../../assets/kapak-sabit.webp');

/** Tabela yukarıdan iner ve askısında sallanıp durur */
function HangingSign() {
  const reduced = useReduced();
  const y = useSharedValue(reduced ? 0 : -260);
  const swing = useSharedValue(reduced ? 0 : -9);
  useEffect(() => {
    if (reduced) return;
    y.set(withDelay(200, withSpring(0, { stiffness: 90, damping: 13 })));
    swing.set(withDelay(450, withSpring(0, { stiffness: 30, damping: 2.4, mass: 1 })));
  }, [reduced, y, swing]);
  const anim = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }, { rotate: `${swing.get()}deg` }] }));
  return (
    <Animated.View style={[st.hang, anim]}>
      <View style={[st.rope, { left: '22%' }]} />
      <View style={[st.rope, { right: '22%' }]} />
      <View style={st.sign}>
        <T style={st.signSmall}>SIFIRDAN</T>
        <T style={st.signBig} accessibilityRole="header" accessibilityLabel="Sıfırdan Holding">HOLDİNG</T>
      </View>
    </Animated.View>
  );
}

export default function Start() {
  const start = useGame((s) => s.start);
  const saved = useGame((s) => s.slots.some((x) => x !== null));
  const [player, setPlayer] = useState('');
  const [holding, setHolding] = useState('');
  const { top, bottom } = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const reduced = useReduced();
  const heroH = Math.max(250, Math.min(height * (height > 740 ? 0.5 : 0.43), 480)) + top;
  const zoom = useSharedValue(0);
  useEffect(() => {
    if (reduced) return;
    zoom.set(withRepeat(withTiming(1, { duration: 14000, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(zoom);
  }, [reduced, zoom]);
  const drift = useAnimatedStyle(() => ({ transform: [{ scale: 1 + zoom.get() * 0.06 }, { translateX: zoom.get() * -8 }] }));
  const go = () => {
    const name = player.trim() || 'Patron';
    start(name, holding.trim() || `${name} Holding`);
  };
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.petrolDeep }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView bounces={false} contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={{ height: heroH, overflow: 'hidden', backgroundColor: '#F2A873' }}>
          <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill, drift]}>
            <Image source={reduced ? COVER_STILL : COVER} placeholder={COVER_STILL} placeholderContentFit="cover" contentFit="cover" contentPosition="bottom" style={StyleSheet.absoluteFill} />
          </Animated.View>
          <LinearGradient pointerEvents="none" colors={['rgba(8, 43, 42, 0)', C.petrolDeep]} style={st.fade} />
          <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, paddingTop: top, alignItems: 'center' }}><HangingSign /></View>
        </View>
        <View style={[st.form, { paddingBottom: bottom + 24 }]}>
          <Pop delay={250}>
            <T c="#fff" style={{ fontSize: 18, lineHeight: 26 }}>
              Cebinde {tl(START_CASH)} var. Bir dükkân aç, fabrikaya çevir, dünyaya sat ve zenginler listesinin tepesine tırman.
            </T>
          </Pop>
          <Pop delay={340} style={{ gap: 6 }}>
            <T v="label" c={C.onPetrol}>Adın</T>
            <TextInput accessibilityLabel="Adın" value={player} onChangeText={setPlayer} maxLength={24} placeholder="Patron" placeholderTextColor={C.muted} style={st.input} />
          </Pop>
          <Pop delay={410} style={{ gap: 6 }}>
            <T v="label" c={C.onPetrol}>Holdinginin adı</T>
            <TextInput accessibilityLabel="Holdinginin adı" value={holding} onChangeText={setHolding} maxLength={28} placeholder={`${player.trim() || 'Patron'} Holding`} placeholderTextColor={C.muted} style={st.input} />
          </Pop>
          <Pop delay={480} style={{ marginTop: 4 }}><Btn label="İşe başla" icon="door-open" onPress={go} style={{ minHeight: 56 }} /></Pop>
          {saved ? <View style={{ gap: 8, marginTop: 8 }}><T v="title" c={C.sign}>Kayıtların</T><Slots loadOnly /></View> : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 90 },
  hang: { alignItems: 'center', transformOrigin: 'top' },
  rope: { position: 'absolute', top: -220, height: 262, width: 3, backgroundColor: '#3A2F1A' },
  sign: { marginTop: 40, backgroundColor: C.sign, borderRadius: 12, borderWidth: 4, borderColor: C.ink, paddingHorizontal: 26, paddingTop: 8, paddingBottom: 6, alignItems: 'center', boxShadow: '0px 12px 24px rgba(8, 43, 42, 0.35)' },
  signSmall: { fontFamily: F.head, fontSize: 24, lineHeight: 27, letterSpacing: 5, color: C.ink },
  signBig: { fontFamily: F.bold, fontSize: 62, lineHeight: 66, color: C.ink },
  form: { flexGrow: 1, paddingHorizontal: 20, paddingTop: 4, gap: 16, width: '100%', maxWidth: 480, alignSelf: 'center' },
  input: { height: 52, borderRadius: 10, backgroundColor: '#fff', paddingHorizontal: 14, fontFamily: F.medium, fontSize: 17, color: C.ink },
});
