import { Image, StyleSheet, Text, View } from 'react-native';

import { brand, colors } from '@/core/theme';

/** EVŞİFA logosu (ev + kalp) ve iki tonlu yazı */
export function Logo({ size = 96, wordmark = true, tagline = false }: { size?: number; wordmark?: boolean; tagline?: boolean }) {
  return (
    <View style={styles.wrap} accessible accessibilityLabel="EVŞİFA">
      <Image source={require('../../assets/logo.png')} style={{ width: size, height: size }} resizeMode="contain" />
      {wordmark ? <Wordmark size={size * 0.42} /> : null}
      {tagline ? <Text style={[styles.tagline, { fontSize: Math.max(14, size * 0.17) }]}>{brand.tagline}</Text> : null}
    </View>
  );
}

export function Wordmark({ size = 28 }: { size?: number }) {
  return (
    <Text style={[styles.word, { fontSize: size }]}>
      <Text style={{ color: brand.light }}>EV</Text>
      <Text style={{ color: brand.main }}>ŞİFA</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 4 },
  word: { fontWeight: '900', letterSpacing: 1 },
  tagline: { color: colors.text, fontWeight: '600', textAlign: 'center', marginTop: 4 },
});
