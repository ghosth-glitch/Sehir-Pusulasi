import { Image } from 'expo-image';
import { View, type StyleProp, type ViewStyle } from 'react-native';

import { useReduced } from '@/settings';

import { artFor } from './artNames';
import { Sym } from './kit';

/** 3B işlenmiş, hareketli görsel. Görsel yoksa simgeye düşer; böylece yeni içerik eklerken ekran boş kalmaz. */
export function Art({ name, size, fallback = 'image-outline', still = false, style }: { name: string; size: number; fallback?: string; still?: boolean; style?: StyleProp<ViewStyle> }) {
  const frozen = useReduced() || still;
  const art = artFor(name);
  return (
    <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]} accessible={false}>
      {art ? <Image source={art[frozen ? 1 : 0]} placeholder={art[1]} placeholderContentFit="contain" style={{ width: size, height: size }} contentFit="contain" /> : <Sym name={fallback} size={size * 0.6} />}
    </View>
  );
}
