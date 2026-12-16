import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { EMERGENCIES } from '@/content/emergencies';
import { useStore } from '@/core/store';
import { colors, radius, spacing } from '@/core/theme';
import { Screen, Section } from '@/core/ui';
import { Hero112 } from '@/features/EmergencyButton';
import { Gif } from '@/features/Gif';
import { isRelevant, relevanceTags } from '@/features/relevance';

export default function AcilScreen() {
  const router = useRouter();
  const profile = useStore((s) => s.profile);

  // Yalnız bu çocuğa uyan durumlar; en acil olanlar başta
  const list = useMemo(() => {
    const tags = relevanceTags(profile);
    const order = { hemen: 0, duzelmezse: 1, gerekirse: 2 } as const;
    return EMERGENCIES.filter((e) => !profile || isRelevant(e.relevantFor, tags)).sort((a, b) => order[a.call112] - order[b.call112]);
  }, [profile]);

  return (
    <Screen>
      <Hero112 />

      <Pressable style={styles.cpr} onPress={() => router.push('/cpr')} accessibilityRole="button">
        <Gif id="kalp-masaji" size={76} style={{ borderRadius: radius.md }} />
        <View style={{ flex: 1 }}>
          <Text style={styles.cprTitle}>Kalp masajı</Text>
          <Text style={styles.cprSub}>Tepki yok, nefes almıyorsa</Text>
        </View>
        <Ionicons name="chevron-forward" size={22} color={colors.red} />
      </Pressable>

      <Section title="Ne oldu?">
        {list.map((e) => (
          <Pressable
            key={e.id}
            onPress={() => router.push(`/acil/${e.id}`)}
            style={({ pressed }) => [styles.row, pressed && { opacity: 0.8 }]}
            accessibilityRole="button"
          >
            <View style={[styles.icon, { backgroundColor: e.call112 === 'hemen' ? colors.redSoft : colors.primarySoft }]}>
              <Ionicons name={e.icon} size={24} color={e.call112 === 'hemen' ? colors.red : colors.primary} />
            </View>
            <Text style={styles.rowText}>{e.title}</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
          </Pressable>
        ))}
      </Section>

      <Pressable style={styles.row} onPress={() => router.push('/acil-bilgi')} accessibilityRole="button">
        <View style={[styles.icon, { backgroundColor: colors.blueSoft }]}>
          <Ionicons name="id-card" size={24} color={colors.blue} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.rowText}>Acil bilgi kartı</Text>
          <Text style={styles.sub}>Ambulans ekibine gösterin</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cpr: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.redSoft,
    borderRadius: radius.lg,
    padding: spacing.sm,
    paddingRight: spacing.md,
  },
  cprTitle: { fontSize: 19, fontWeight: '900', color: colors.red },
  cprSub: { fontSize: 14, color: colors.text, marginTop: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    minHeight: 64,
  },
  icon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1, fontSize: 17, fontWeight: '700', color: colors.text },
  sub: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
});
