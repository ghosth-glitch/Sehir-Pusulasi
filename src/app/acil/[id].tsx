import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getEmergency } from '@/content/emergencies';
import { GIF_FOR } from '@/content/howto';
import { notify } from '@/core/dialog';
import { useStore } from '@/core/store';
import { colors, radius, spacing } from '@/core/theme';
import { Button, Callout, Card, EmptyState, H3, P, Row, Screen, Section, Toggle } from '@/core/ui';
import { pad } from '@/domain/time';
import { Call112Button } from '@/features/EmergencyButton';
import { Gif } from '@/features/Gif';

function useStopwatch(running: boolean) {
  const [start, setStart] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [running]);
  const sec = Math.max(0, Math.floor((now - start) / 1000));
  return { sec, text: `${pad(Math.floor(sec / 60))}:${pad(sec % 60)}`, reset: () => { setStart(Date.now()); setNow(Date.now()); } };
}

export default function EmergencyProtocolScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const e = getEmergency(id);
  const seizurePlan = useStore((s) => s.profile?.seizurePlan);
  const ready = useStore((s) => s.readyEmergencies.includes(id));
  const toggleReady = useStore((s) => s.toggleReady);
  const addOutcome = useStore((s) => s.addOutcome);
  const [done, setDone] = useState<number[]>([]);
  const [running, setRunning] = useState(true);
  const watch = useStopwatch(running);

  if (!e) return <Screen><EmptyState icon="help" title="Protokol bulunamadı" /></Screen>;

  const log = (success: boolean) => {
    addOutcome({ kind: 'acil_durum_yonetimi', success, protocolId: e.id, note: `${done.length}/${e.steps.length} adım · ${watch.text}` });
    setRunning(false);
    notify('Kaydedildi', 'Olay kaydı sağlık ekibinizin raporuna eklendi.');
    router.back();
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: e.title, headerStyle: { backgroundColor: colors.redSoft } }} />

      <View style={styles.timerRow}>
        <Ionicons name="timer-outline" size={22} color={colors.red} />
        <Text style={styles.timer}>{watch.text}</Text>
        <Text style={styles.timerLabel}>geçen süre</Text>
        <View style={{ flex: 1 }} />
        <Button title="Sıfırla" variant="ghost" onPress={watch.reset} />
      </View>

      {e.call112 === 'hemen' ? <Call112Button compact /> : null}

      {GIF_FOR[e.id] ? <Gif id={GIF_FOR[e.id]} size={220} style={{ alignSelf: 'center' }} /> : null}

      <Card>
        <H3>Nasıl anlarım?</H3>
        {e.recognize.map((r) => (
          <P key={r}>• {r}</P>
        ))}
      </Card>

      {e.id === 'nobet' && seizurePlan?.hasSeizureHistory ? (
        <Callout tone="warn" title="Çocuğunuzun nöbet planı">
          <P>
            {seizurePlan.rescueMedication ? `Kurtarma ilacı: ${seizurePlan.rescueMedication}. ` : ''}
            {seizurePlan.rescueAfterMinutes ? `${seizurePlan.rescueAfterMinutes}. dakikada verin. ` : ''}
            {seizurePlan.callEmergencyAfterMinutes ? `${seizurePlan.callEmergencyAfterMinutes}. dakikada 112.` : ''}
          </P>
        </Callout>
      ) : null}

      <Section title="Adımlar — yaptıkça dokunun">
        {e.steps.map((s, i) => {
          const isDone = done.includes(i);
          return (
            <Pressable
              key={i}
              onPress={() => setDone(isDone ? done.filter((x) => x !== i) : [...done, i])}
              style={[styles.step, s.critical && styles.critical, isDone && styles.done]}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: isDone }}
            >
              <View style={[styles.num, s.critical && { backgroundColor: colors.red }, isDone && { backgroundColor: colors.green }]}>
                {isDone ? <Ionicons name="checkmark" size={18} color={colors.white} /> : <Text style={styles.numText}>{i + 1}</Text>}
              </View>
              <Text style={[styles.stepText, s.critical && { fontWeight: '800' }]}>{s.text}</Text>
            </Pressable>
          );
        })}
      </Section>

      {e.call112 !== 'hemen' ? <Call112Button compact /> : null}

      <Card>
        <H3>Sonrasında</H3>
        {e.after.map((a) => (
          <P key={a}>• {a}</P>
        ))}
      </Card>

      <Section title="Olayı kaydet">
        <Row>
          <Button title="Düzeldi" variant="success" icon="checkmark-circle" onPress={() => log(true)} style={{ flex: 1 }} />
          <Button title="112/hastane gerekti" variant="secondary" onPress={() => log(false)} style={{ flex: 1 }} />
        </Row>
      </Section>

      <Toggle label="Bu durum için hazırım" description="Adımları okudum, malzemelerimin yerini biliyorum." value={ready} onChange={() => toggleReady(e.id)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  timerRow: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.redSoft, borderRadius: radius.md, paddingHorizontal: spacing.md },
  timer: { fontSize: 28, fontWeight: '900', color: colors.red, fontVariant: ['tabular-nums'] },
  timerLabel: { color: colors.red, fontSize: 12 },
  step: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  critical: { borderColor: colors.red, borderWidth: 2 },
  done: { backgroundColor: '#F0F7F3', borderColor: colors.green },
  num: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  numText: { color: colors.white, fontWeight: '800' },
  stepText: { flex: 1, fontSize: 16, color: colors.text, lineHeight: 22 },
});
