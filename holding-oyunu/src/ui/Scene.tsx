import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { SECTORS } from '@/game/data';
import type { SectorId } from '@/game/types';
import { useReduced } from '@/settings';

import { Sym } from './kit';
import { SCENES } from './sceneArt';
import { C, F } from './theme';

const DROPS = Array.from({ length: 26 }, (_, i) => ({ left: `${(i * 61.8) % 100}%` as const, top: (i * 37) % 240, len: 10 + (i % 4) * 4 }));

/** Kriz yağmuru: tek katman kayar, damlalar sabittir */
function Rain() {
  const y = useSharedValue(0);
  useEffect(() => {
    y.set(withRepeat(withTiming(240, { duration: 620, easing: Easing.linear }), -1));
    return () => cancelAnimation(y);
  }, [y]);
  const fall = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }, { rotate: '6deg' }] }));
  return (
    <Animated.View pointerEvents="none" style={[st.rain, fall]}>
      {[0, 240].map((o) => DROPS.map((d, i) => <View key={`${o}-${i}`} style={[st.drop, { left: d.left, top: d.top + o, height: d.len }]} />))}
    </Animated.View>
  );
}

interface Props {
  sector: SectorId;
  stage: number;
  name: string;
  running: boolean;
  exporting: boolean;
  gloomy?: boolean;
}

/** İşletmenin 3B, hareketli görünümü. Üretim durunca ya da hareket azaltılınca sabit kare gösterilir. */
export const Scene = memo(function Scene({ sector, stage, name, running, exporting, gloomy }: Props) {
  const still = useReduced();
  const { icon, stages, service } = SECTORS[sector];
  const [live, frozen] = SCENES[sector][stage];
  return (
    <View style={st.box} accessible accessibilityRole="image" accessibilityLabel={`${name}: ${stages[stage]}${running ? '' : service ? ', hizmet durdu' : ', üretim durdu'}`}>
      <Image source={running && !still ? live : frozen} placeholder={frozen} placeholderContentFit="cover" contentFit="cover" transition={250} style={StyleSheet.absoluteFill} />
      {gloomy ? <LinearGradient pointerEvents="none" colors={['rgba(38, 56, 72, 0.62)', 'rgba(38, 56, 72, 0.28)']} style={StyleSheet.absoluteFill} /> : null}
      {gloomy && !still ? <Rain /> : null}
      {running ? null : <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(23, 33, 31, 0.5)' }]} />}
      {name ? (
        <View style={st.sign}>
          <Sym name={icon} size={16} color={C.ink} />
          <Text numberOfLines={1} style={st.signText}>{name}</Text>
        </View>
      ) : null}
      {running ? null : <View style={st.closed}><Text style={[st.signText, { color: '#fff' }]}>{service ? 'Hizmet durdu' : 'Üretim durdu'}</Text></View>}
      {exporting ? <View style={st.export}><Sym name="earth" size={14} color="#fff" /><Text style={st.exportText}>{service ? 'Yurt dışı' : 'İhracat'}</Text></View> : null}
    </View>
  );
});

const st = StyleSheet.create({
  box: { width: '100%', aspectRatio: 16 / 9, maxHeight: 260, overflow: 'hidden', backgroundColor: '#93C880' },
  rain: { position: 'absolute', left: -20, right: -20, top: -240, height: 480 },
  drop: { position: 'absolute', width: 1.5, borderRadius: 1, backgroundColor: 'rgba(222, 238, 246, 0.55)' },
  sign: { position: 'absolute', left: 10, top: 10, maxWidth: '62%', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.sign, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4, boxShadow: '0px 2px 6px rgba(13, 40, 38, 0.35)' },
  signText: { fontFamily: F.bold, fontSize: 18, color: C.ink, flexShrink: 1 },
  closed: { position: 'absolute', right: 10, top: 10, backgroundColor: C.down, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  export: { position: 'absolute', right: 10, bottom: 10, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(13, 63, 61, 0.86)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  exportText: { fontFamily: F.bold, fontSize: 14, color: '#fff' },
});
