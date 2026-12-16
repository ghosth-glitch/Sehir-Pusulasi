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
export function Call112Button({ compact }: { compact?: boolean }) {
  const router = useRouter();
  const onPress = () => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    router.push('/acil-bilgi');
    setTimeout(() => call112(), 350);
  };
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
});
