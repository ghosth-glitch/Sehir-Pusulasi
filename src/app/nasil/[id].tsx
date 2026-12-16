import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { getHowTo } from '@/content/howto';
import { colors, radius, spacing } from '@/core/theme';
import { Button, EmptyState, Row, Screen, Small } from '@/core/ui';
import { HowToVideo } from '@/features/VideoBox';

export default function HowToScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const h = getHowTo(id);
  if (!h) return <Screen><EmptyState icon="help" title="Bulunamadı" /></Screen>;

  return (
    <Screen>
      <Stack.Screen options={{ title: h.title }} />
      <HowToVideo source={h.video} />
      <Row>
        <Ionicons name="time-outline" size={20} color={colors.primary} />
        <Text style={styles.when}>{h.when}</Text>
      </Row>

      <View style={{ gap: spacing.sm }}>
        {h.steps.map((s, i) => (
          <View key={s} style={styles.step}>
            <View style={styles.num}>
              <Text style={styles.numText}>{i + 1}</Text>
            </View>
            <Text style={styles.stepText}>{s}</Text>
          </View>
        ))}
      </View>

      {h.warning ? (
        <View style={styles.warn}>
          <Ionicons name="warning" size={22} color={colors.red} />
          <Text style={styles.warnText}>{h.warning}</Text>
        </View>
      ) : null}

      {h.guideId ? (
        <Button title="Daha fazla bilgi" variant="secondary" icon="book-outline" onPress={() => router.push(`/rehber/${h.guideId}`)} />
      ) : null}
      {h.id === 'kalp-masaji' ? (
        <Button title="Kalp masajı ekranını aç" icon="heart-circle" onPress={() => router.push('/cpr')} />
      ) : null}
      <Small style={{ textAlign: 'center' }}>Sağlık ekibinizin size özel talimatı her zaman önceliklidir.</Small>
    </Screen>
  );
}

const styles = StyleSheet.create({
  when: { fontSize: 16, fontWeight: '700', color: colors.primary, flex: 1 },
  step: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  num: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  numText: { color: colors.white, fontWeight: '900', fontSize: 16 },
  stepText: { flex: 1, fontSize: 17, lineHeight: 24, color: colors.text, fontWeight: '500' },
  warn: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center', backgroundColor: colors.redSoft, borderRadius: radius.lg, padding: spacing.md },
  warnText: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.red },
});
