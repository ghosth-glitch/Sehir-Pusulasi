import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { call112 } from '@/core/services/emergency';
import { colors, radius } from '@/core/theme';

/**
 * Tek dokunuşla 112: Acil Bilgi Ekranını açar ve aramayı başlatır.
 * Yanlışlıkla aramayı önlemek için uzun basma GEREKTİRMEZ — acil durumda
 * hız önceliklidir; ancak bilgi ekranı aramayla birlikte açılır.
 */
function useCall112() {
  const router = useRouter();
  return () => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    router.push('/acil-bilgi');
    setTimeout(() => call112(), 350);
  };
}

/** Acil sekmesindeki büyük "SOS 112" alanı */
export function SosHero() {
  const onPress = useCall112();
  return (
    <View style={styles.hero}>
      <Text style={styles.heroTitle}>ACİL DURUMDA{'\n'}TEK TUŞA BASIN</Text>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="112 acil çağrı"
        style={({ pressed }) => [styles.ring, pressed && { transform: [{ scale: 0.96 }] }]}
      >
        <View style={styles.circle}>
          <Text style={styles.sos}>SOS</Text>
          <Text style={styles.num}>112</Text>
        </View>
      </Pressable>
      <Text style={styles.heroSub}>Arama başlar ve acil bilgi ekranı açılır</Text>
    </View>
  );
}

export function Call112Button({ compact }: { compact?: boolean }) {
  const onPress = useCall112();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="112 acil çağrı"
      style={({ pressed }) => [styles.btn, compact && styles.compact, pressed && { opacity: 0.85 }]}
    >
      <Ionicons name="call" size={compact ? 22 : 30} color={colors.white} />
      <View>
        <Text style={[styles.title, compact && { fontSize: 18 }]}>112’yi ARA</Text>
        {!compact && <Text style={styles.sub}>Acil bilgi ekranı otomatik açılır</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: colors.red,
    borderRadius: radius.xl,
    paddingVertical: 18,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    shadowColor: colors.red,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  compact: { paddingVertical: 12, borderRadius: radius.lg },
  title: { color: colors.white, fontSize: 24, fontWeight: '900', letterSpacing: 0.5 },
  sub: { color: '#FFE3E3', fontSize: 12, fontWeight: '600' },
  hero: { backgroundColor: colors.red, borderRadius: radius.xl, paddingVertical: 22, alignItems: 'center', gap: 14 },
  heroTitle: { color: colors.white, fontSize: 15, fontWeight: '800', textAlign: 'center', letterSpacing: 0.5 },
  heroSub: { color: '#FFE3E3', fontSize: 12, fontWeight: '600' },
  ring: { width: 150, height: 150, borderRadius: 75, backgroundColor: 'rgba(255,255,255,0.25)', alignItems: 'center', justifyContent: 'center' },
  circle: { width: 124, height: 124, borderRadius: 62, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  sos: { color: colors.red, fontSize: 38, fontWeight: '900', letterSpacing: 1 },
  num: { color: colors.red, fontSize: 18, fontWeight: '800', marginTop: -4 },
});
