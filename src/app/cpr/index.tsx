import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CPR_AFTER, CPR_STEPS } from '@/content/cpr';
import { useStore } from '@/core/store';
import { colors, spacing } from '@/core/theme';
import { Button, Callout, Card, ChipGroup, H3, ListItem, P, Row, Screen, Section, Small } from '@/core/ui';
import { ageInMonths } from '@/domain/earlyWarning';
import { formatDate } from '@/domain/time';
import { Call112Button } from '@/features/EmergencyButton';
import { Gif } from '@/features/Gif';

type View_ = 'bebek' | 'cocuk';

export default function CprScreen() {
  const router = useRouter();
  const profile = useStore((s) => s.profile);
  const watched = useStore((s) => s.watched.find((w) => w.id === 'v-cpr'));
  const ready = useStore((s) => s.readyEmergencies.includes('cpr'));
  const toggleReady = useStore((s) => s.toggleReady);
  const lastQuiz = useStore((s) => [...s.quizAttempts].reverse().find((q) => q.quizId === 'cpr'));
  const hasTrach = profile?.respiratorySupport.includes('trakeostomi') ?? false;
  const months = ageInMonths(profile?.birthDate);
  const [mode, setMode] = useState<View_>(months !== undefined && months < 12 ? 'bebek' : 'cocuk');

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Kalp masajı ve 112' }} />
      <Call112Button />
      <Gif id="kalp-masaji" />
      <ChipGroup
        options={[
          { value: 'bebek', label: 'Bebek (<1 yaş)' },
          { value: 'cocuk', label: 'Çocuk (1 yaş – ergenlik)' },
        ]}
        value={mode}
        onChange={(v) => setMode(v as View_)}
      />
      {hasTrach && (
        <Callout tone="warn" title="Trakeostomili çocuk">
          Kurtarıcı soluklar ambu ile doğrudan kanülden verilir. Kanül tıkalı veya çıkmışsa önce kanülü değiştirin.
        </Callout>
      )}

      <Section title="Adım adım temel yaşam desteği">
        {CPR_STEPS.map((s) => (
          <Card key={s.id}>
            <H3>{s.title}</H3>
            <P>{s.text}</P>
            {mode === 'bebek' && s.infant ? <P style={styles.variant}>👶 {s.infant}</P> : null}
            {mode === 'cocuk' && s.child ? <P style={styles.variant}>🧒 {s.child}</P> : null}
            {s.trach ? (
              <View style={[styles.trach, !hasTrach && { opacity: 0.7 }]}>
                <Text style={styles.trachText}>🫁 {s.trach}</Text>
              </View>
            ) : null}
          </Card>
        ))}
      </Section>

      <Section title="Pratik alanı">
        <ListItem icon="play-circle" title="Kısa video: Çocukta CPR" subtitle={watched ? `${watched.count} kez izlendi · son ${formatDate(watched.at)}` : 'Henüz izlenmedi'} onPress={() => router.push('/egitim/video/v-cpr')} />
        {hasTrach ? <ListItem icon="play-circle" title="Trakeostomili çocukta CPR farkları" onPress={() => router.push('/egitim/video/v-cpr-trach')} /> : null}
        <ListItem icon="musical-notes" title="Bası ritmi pratiği" subtitle="Dakikada 110 ritim, 15:2 sayaç" onPress={() => router.push('/cpr/pratik')} iconColor={colors.red} iconBg={colors.redSoft} />
        <ListItem
          icon="school"
          title="CPR bilgi testi"
          subtitle={lastQuiz ? `Son puan: ${lastQuiz.score}/${lastQuiz.total} (${formatDate(lastQuiz.at)})` : 'Bilgi düzeyinizi ölçün'}
          onPress={() => router.push('/egitim/sinav/cpr')}
        />
        <Row>
          <Button title={ready ? 'Hazırım ✓' : 'Ben hazırım'} variant={ready ? 'success' : 'primary'} onPress={() => toggleReady('cpr')} style={{ flex: 1 }} />
          <Button title="Tekrar izle" variant="secondary" icon="refresh" onPress={() => router.push('/egitim/video/v-cpr')} style={{ flex: 1 }} />
        </Row>
      </Section>

      <Section title="CPR sonrası yapılacaklar">
        <Card>
          {CPR_AFTER.map((a) => (
            <P key={a}>• {a}</P>
          ))}
        </Card>
      </Section>
      <Small>Kaynak: ERC 2021 Pediatrik Temel Yaşam Desteği. Gerçek eğitim yerine geçmez; sertifikalı bir CPR eğitimine katılmanız önerilir.</Small>
    </Screen>
  );
}

const styles = StyleSheet.create({
  variant: { backgroundColor: colors.blueSoft, padding: spacing.sm, borderRadius: 8 },
  trach: { backgroundColor: colors.yellowSoft, padding: spacing.sm, borderRadius: 8 },
  trachText: { color: colors.text, fontSize: 14, fontWeight: '600' },
});
