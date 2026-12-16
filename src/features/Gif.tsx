import { Image } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { GIFS, type GifId } from '@/content/howto';
import { radius } from '@/core/theme';

/** Döngüde oynayan bakım animasyonu (GIF). */
export function Gif({ id, size, style }: { id: GifId; size?: number; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[styles.box, size ? { width: size, height: size } : styles.full, style]}>
      <Image source={GIFS[id]} style={StyleSheet.absoluteFill} contentFit="cover" autoplay accessibilityIgnoresInvertColors />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { overflow: 'hidden', borderRadius: radius.lg },
  full: { width: '100%', aspectRatio: 1 },
});
