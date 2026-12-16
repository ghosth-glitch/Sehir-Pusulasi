import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { getGuide } from '@/content/guides';
import { VIDEOS } from '@/content/education';
import { GIF_FOR } from '@/content/howto';
import { CONTENT_META } from '@/content/meta';
import { colors, spacing } from '@/core/theme';
import { Gif } from '@/features/Gif';
import { Button, Callout, Card, EmptyState, H2, H3, ListItem, P, Screen, Section, Small, Toggle } from '@/core/ui';

export default function GuideScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const g = getGuide(id);
  const [checked, setChecked] = useState<number[]>([]);

  if (!g) return <Screen><EmptyState icon="help" title="Rehber bulunamadı" /></Screen>;
  const video = VIDEOS.find((v) => v.guideId === g.id);

  return (
    <Screen>
      <Stack.Screen options={{ title: g.title }} />
      <View style={{ gap: 4 }}>
        <H2>{g.title}</H2>
        <P muted>{g.summary}</P>
        {CONTENT_META.reviewStatus === 'taslak' ? <Small style={{ color: colors.yellow }}>Taslak içerik — klinik ekip onayı bekleniyor</Small> : null}
      </View>
      {GIF_FOR[g.id] ? <Gif id={GIF_FOR[g.id]} /> : null}

      {video ? (
        <ListItem icon="play-circle" title="Önce izle" subtitle={`${video.title} · ${video.minutes} dk`} onPress={() => router.push(`/egitim/video/${video.id}`)} />
      ) : null}

      {g.prepare?.length ? (
        <Card>
          <H3>Hazırlık</H3>
          {g.prepare.map((p) => (
            <P key={p}>• {p}</P>
          ))}
        </Card>
      ) : null}

      <Section title="Adımlar">
        {g.steps.map((s, i) => (
          <Card key={i}>
            <View style={styles.stepRow}>
              <View style={styles.num}>
                <Text style={styles.numText}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                {s.title ? <H3>{s.title}</H3> : null}
                <P>{s.text}</P>
                {s.warning ? (
                  <View style={styles.warn}>
                    <Ionicons name="warning" size={16} color={colors.red} />
                    <Text style={styles.warnText}>{s.warning}</Text>
                  </View>
                ) : null}
              </View>
            </View>
          </Card>
        ))}
      </Section>

      {g.redFlags?.length ? (
        <Callout tone="danger" title="Ne zaman yardım istemeli?">
          {g.redFlags.map((r) => (
            <P key={r}>• {r}</P>
          ))}
        </Callout>
      ) : null}

      {g.skillChecklist?.length ? (
        <Section title="Beceri kontrol listesi — sonra uygula">
          {g.skillChecklist.map((c, i) => (
            <Toggle key={c} label={c} value={checked.includes(i)} onChange={(v) => setChecked(v ? [...checked, i] : checked.filter((x) => x !== i))} />
          ))}
          {checked.length === g.skillChecklist.length ? <Callout tone="success">Tüm adımları tamamladınız. Harika!</Callout> : null}
        </Section>
      ) : null}

      {g.quizId ? <Button title="Mini sınavla kendini dene" icon="school" variant="secondary" onPress={() => router.push(`/egitim/sinav/${g.quizId}`)} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stepRow: { flexDirection: 'row', gap: spacing.md },
  num: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  numText: { color: colors.white, fontWeight: '800' },
  warn: { flexDirection: 'row', gap: 6, alignItems: 'flex-start', backgroundColor: colors.redSoft, padding: 8, borderRadius: 8 },
  warnText: { flex: 1, color: colors.red, fontWeight: '700', fontSize: 14 },
});
