import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { getEmergency } from '@/content/emergencies';
import { useStore } from '@/core/store';
import { colors, levelColors, radius, spacing } from '@/core/theme';
import { Button, Callout, Card, ChipGroup, Field, H2, ListItem, P, Row, Screen, Section, Toggle } from '@/core/ui';
import { LEVEL_LABEL, assessWarning } from '@/domain/earlyWarning';
import type { Assessment, WarningInput } from '@/domain/types';
import { Call112Button } from '@/features/EmergencyButton';

const CONSCIOUSNESS: { value: NonNullable<WarningInput['consciousness']>; label: string }[] = [
  { value: 'olagan', label: 'Her zamanki gibi' },
  { value: 'uykuya_egilim', label: 'Çok uykulu' },
  { value: 'zor_uyaniyor', label: 'Zor uyanıyor' },
  { value: 'yanitsiz', label: 'Tepki vermiyor' },
];

const SIGNS: { key: keyof WarningInput; label: string; description?: string; trachOnly?: boolean }[] = [
  { key: 'cyanosis', label: 'Dudakları/yüzü morarıyor' },
  { key: 'apnea', label: 'Nefesi duruyor' },
  { key: 'retractions', label: 'Nefes alırken göğsü içe çekiliyor', description: 'Kaburga araları veya boyun çukuru' },
  { key: 'trachBlockSuspected', label: 'Kanülden hava geçmiyor', description: 'Sonda ilerlemiyor', trachOnly: true },
  { key: 'decannulation', label: 'Kanül yerinden çıktı', trachOnly: true },
  { key: 'trachAirLeak', label: 'Kanülün kenarından hava kaçıyor', trachOnly: true },
  { key: 'suctionIncreased', label: 'Daha sık balgam çekmem gerekiyor' },
  { key: 'secretionChange', label: 'Balgamın rengi veya kıvamı değişti' },
  { key: 'feedingIntolerance', label: 'Beslenmeyi kaldıramıyor', description: 'Kusma, karın şişliği' },
  { key: 'reducedUrine', label: 'Daha az çiş yapıyor / bezi kuru' },
  { key: 'parentConcern', label: 'İçime sinmiyor, normalden farklı', description: 'Tarif edemesem de bir şeyler yolunda değil' },
];

const num = (s: string) => {
  const n = parseFloat(s.replace(',', '.'));
  return Number.isNaN(n) ? undefined : n;
};

export default function EarlyWarning() {
  const router = useRouter();
  const profile = useStore((s) => s.profile);
  const addAssessment = useStore((s) => s.addAssessment);
  const addVital = useStore((s) => s.addVital);
  const sendMessage = useStore((s) => s.sendMessage);
  const [input, setInput] = useState<WarningInput>({ consciousness: 'olagan' });
  const [vals, setVals] = useState({ spo2: '', resp: '', hr: '', temp: '', seizure: '' });
  const [result, setResult] = useState<Assessment | null>(null);
  const hasTrach = profile?.respiratorySupport.includes('trakeostomi') ?? true;

  const evaluate = () => {
    const full: WarningInput = {
      ...input,
      spo2: num(vals.spo2),
      respRate: num(vals.resp),
      heartRate: num(vals.hr),
      temperature: num(vals.temp),
      seizureMinutes: num(vals.seizure),
    };
    const res = assessWarning(full, profile);
    const saved = addAssessment({ input: full, result: res });
    // Ölçülen değerleri günlük izleme de yaz
    if (full.spo2 !== undefined) addVital({ kind: 'spo2', value: full.spo2, note: 'Erken uyarı' });
    if (full.respRate !== undefined) addVital({ kind: 'solunum', value: full.respRate, note: 'Erken uyarı' });
    if (full.heartRate !== undefined) addVital({ kind: 'nabiz', value: full.heartRate, note: 'Erken uyarı' });
    if (full.temperature !== undefined) addVital({ kind: 'ates', value: full.temperature, note: 'Erken uyarı' });
    setResult(saved);
  };

  if (result) {
    const r = result.result;
    const lc = levelColors[r.level];
    const protocols = Array.from(new Set(r.findings.map((f) => f.protocolId).filter(Boolean) as string[]))
      .map((id) => (id === 'cpr' ? { id: 'cpr', title: 'Kalp masajı (CPR)' } : getEmergency(id)))
      .filter(Boolean) as { id: string; title: string }[];

    return (
      <Screen>
        <View style={[styles.banner, { backgroundColor: lc.fg }]}>
          <Ionicons name={r.level === 'kirmizi' ? 'alert-circle' : r.level === 'sari' ? 'warning' : 'checkmark-circle'} size={44} color={colors.white} />
          <Text style={styles.bannerText}>{LEVEL_LABEL[r.level]}</Text>
        </View>

        {r.level === 'kirmizi' && <Call112Button />}

        <Card tone={{ bg: lc.bg, fg: lc.fg }}>
          <H2 style={{ color: lc.fg }}>Ne yapmalıyım?</H2>
          {r.actions.map((a, i) => (
            <P key={i}>
              {i + 1}. {a}
            </P>
          ))}
        </Card>

        {protocols.length > 0 && (
          <Section title="Şimdi bunlara bakın">
            {protocols.map((p) => (
              <ListItem
                key={p.id}
                icon="alert-circle"
                iconColor={colors.red}
                iconBg={colors.redSoft}
                title={p.title}
                onPress={() => router.push(p.id === 'cpr' ? '/cpr' : `/acil/${p.id}`)}
              />
            ))}
          </Section>
        )}

        {r.findings.length > 0 && (
          <Section title="Neden?">
            {r.findings.map((f) => (
              <Row key={f.code}>
                <View style={[styles.dot, { backgroundColor: levelColors[f.level].fg }]} />
                <P style={{ flex: 1 }}>{f.message}</P>
              </Row>
            ))}
          </Section>
        )}

        {r.level !== 'yesil' && (
          <Button
            title="Sağlık ekibine bildir"
            icon="send"
            variant="secondary"
            onPress={() => {
              sendMessage({
                text: `[Erken uyarı: ${LEVEL_LABEL[r.level]}]\n${r.findings.map((f) => `• ${f.message}`).join('\n')}`,
              });
              router.push('/tele');
            }}
          />
        )}
        <Callout tone="info">Bu sonuç yalnızca yardımcıdır. İçinizden bir ses kötü bir şey olduğunu söylüyorsa yardım isteyin.</Callout>
        <Button title="Yeniden kontrol et" variant="ghost" onPress={() => setResult(null)} />
      </Screen>
    );
  }

  return (
    <Screen footer={<Button title="Sonucu göster" icon="arrow-forward" onPress={evaluate} size="lg" />}>
      <Callout tone="danger" title="Nefes almıyor veya tepki vermiyor mu?">
        <P>Beklemeyin: HEMEN 112’yi arayın ve kalp masajına başlayın.</P>
      </Callout>

      <Section title="1. Ölçümler (bildiklerinizi yazın)">
        <Row>
          <Field label="Oksijen (%)" value={vals.spo2} onChangeText={(v) => setVals({ ...vals, spo2: v })} keyboardType="number-pad" placeholder={profile?.baseline.usualSpo2 ? `olağan ${profile.baseline.usualSpo2}` : ''} flex />
          <Field label="Nefes (1 dakikada)" value={vals.resp} onChangeText={(v) => setVals({ ...vals, resp: v })} keyboardType="number-pad" placeholder={profile?.baseline.usualRespRate ? `olağan ${profile.baseline.usualRespRate}` : ''} flex />
        </Row>
        <Row>
          <Field label="Ateş (°C)" value={vals.temp} onChangeText={(v) => setVals({ ...vals, temp: v })} keyboardType="decimal-pad" flex />
          <Field label="Nabız (1 dakikada)" value={vals.hr} onChangeText={(v) => setVals({ ...vals, hr: v })} keyboardType="number-pad" flex />
        </Row>
        <ListItem icon="play-circle" title="Nefes nasıl sayılır?" subtitle="Hareketli anlatım" onPress={() => router.push('/nasil/nefes-sayma')} />
      </Section>

      <Section title="2. Uyanıklık">
        <ChipGroup options={CONSCIOUSNESS} value={input.consciousness} onChange={(v) => setInput({ ...input, consciousness: v as WarningInput['consciousness'] })} />
      </Section>

      <Section title="3. Gördüğünüz belirtiler">
        {SIGNS.filter((s) => !s.trachOnly || hasTrach).map((s) => (
          <Toggle
            key={s.key}
            label={s.label}
            description={s.description}
            value={!!input[s.key]}
            onChange={(v) => setInput({ ...input, [s.key]: v })}
          />
        ))}
        <Field label="Nöbet olduysa kaç dakika sürdü?" value={vals.seizure} onChangeText={(v) => setVals({ ...vals, seizure: v })} keyboardType="number-pad" />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: { borderRadius: radius.xl, padding: spacing.xl, alignItems: 'center', gap: spacing.sm },
  bannerText: { color: colors.white, fontSize: 24, fontWeight: '900', textAlign: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
});
