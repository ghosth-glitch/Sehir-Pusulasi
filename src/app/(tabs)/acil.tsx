import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { EMERGENCIES } from '@/content/emergencies';
import { useStore } from '@/core/store';
import { colors, radius, spacing } from '@/core/theme';
import { Card, H3, P, Row, Screen, Section, Small } from '@/core/ui';
import { Call112Button } from '@/features/EmergencyButton';
import { relevanceTags } from '@/features/relevance';

export default function AcilScreen() {
  const router = useRouter();
  const profile = useStore((s) => s.profile);
  const tags = relevanceTags(profile);

  // Çocuğa uygun protokoller önce
  const sorted = useMemo(() => {
    const score = (r?: string[]) => (!r ? 1 : r.some((x) => tags.has(x)) ? 2 : 0);
    return [...EMERGENCIES].sort((a, b) => score(b.relevantFor) - score(a.relevantFor));
  }, [tags]);

  return (
    <Screen>
      <Call112Button />

      <Row>
        <Card style={styles.half} onPress={() => router.push('/cpr')} tone={{ bg: colors.redSoft, fg: colors.red }}>
          <Ionicons name="heart-circle" size={30} color={colors.red} />
          <H3 style={{ color: colors.red }}>CPR rehberi</H3>
          <Small>Adım adım temel yaşam desteği</Small>
        </Card>
        <Card style={styles.half} onPress={() => router.push('/erken-uyari')} tone={{ bg: colors.yellowSoft, fg: colors.yellow }}>
          <Ionicons name="speedometer" size={30} color={colors.yellow} />
          <H3 style={{ color: colors.yellow }}>Kötüleşiyor mu?</H3>
          <Small>Yeşil / sarı / kırmızı değerlendirme</Small>
        </Card>
      </Row>

      <Card onPress={() => router.push('/acil-bilgi')}>
        <Row>
          <Ionicons name="id-card" size={22} color={colors.primary} />
          <P style={{ flex: 1, fontWeight: '700' }}>Acil bilgi ekranını göster</P>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </Row>
        <Small>112 görevlisine ya da ambulans ekibine okuyabileceğiniz özet.</Small>
      </Card>

      <Section title="Acil durumlar">
        <View style={styles.grid}>
          {sorted.map((e) => {
            const relevant = e.relevantFor?.some((x) => tags.has(x));
            return (
              <Pressable
                key={e.id}
                onPress={() => router.push(`/acil/${e.id}`)}
                style={({ pressed }) => [styles.tile, relevant && styles.tileRelevant, pressed && { opacity: 0.8 }]}
                accessibilityRole="button"
              >
                <Ionicons name={e.icon} size={26} color={e.call112 === 'hemen' ? colors.red : colors.primary} />
                <Text style={styles.tileText}>{e.title}</Text>
                {e.call112 === 'hemen' ? <Text style={styles.tag}>112 HEMEN</Text> : null}
              </Pressable>
            );
          })}
        </View>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  half: { flex: 1, gap: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: {
    width: '48.5%',
    minHeight: 96,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: 6,
  },
  tileRelevant: { borderColor: colors.primary, borderWidth: 1.5 },
  tileText: { fontSize: 15, fontWeight: '700', color: colors.text },
  tag: { fontSize: 11, fontWeight: '800', color: colors.red },
});
