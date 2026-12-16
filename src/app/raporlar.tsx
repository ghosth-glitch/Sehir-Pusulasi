import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Share, View } from 'react-native';

import { notify } from '@/core/dialog';
import { buildResearchSummary, shareReportPdf } from '@/core/services/report';
import { useStore } from '@/core/store';
import { colors } from '@/core/theme';
import { Button, Card, ChipGroup, Field, ListItem, P, Row, Screen, Section, Small, Stat } from '@/core/ui';
import { formatDateTime } from '@/domain/time';
import type { OutcomeEventKind } from '@/domain/types';

const OUTCOME_LABEL: Record<OutcomeEventKind, string> = {
  acil_basvuru: 'Acil servise başvuru',
  yeniden_yatis: 'Hastaneye yeniden yatış',
  ilac_hatasi: 'İlaç uygulama hatası',
  acil_durum_yonetimi: 'Acil durum yönetimi',
};

export default function Reports() {
  const router = useRouter();
  const state = useStore();
  const [days, setDays] = useState<'7' | '30'>('7');
  const [busy, setBusy] = useState(false);
  const [kind, setKind] = useState<OutcomeEventKind>('acil_basvuru');
  const [note, setNote] = useState('');
  const r = buildResearchSummary(state, Number(days));
  const medIssues = r.medication.late + r.medication.skipped + r.medication.duplicates;

  const pdf = async () => {
    setBusy(true);
    try {
      await shareReportPdf(useStore.getState(), Number(days));
    } catch {
      notify('Rapor oluşturulamadı');
    } finally {
      setBusy(false);
    }
  };

  const exportJson = () =>
    Share.share({ title: 'Araştırma verisi', message: JSON.stringify(buildResearchSummary(useStore.getState(), Number(days)), null, 2) });

  return (
    <Screen>
      <ChipGroup
        options={[
          { value: '7', label: 'Son 7 gün' },
          { value: '30', label: 'Son 30 gün' },
        ]}
        value={days}
        onChange={(v) => setDays(v as '7' | '30')}
      />
      <Card>
        <Row>
          <Stat label="İlaç sorunu" value={medIssues} tone={medIssues ? colors.red : colors.green} />
          <Stat label="Sarı uyarı" value={r.assessments.sari} tone={colors.yellow} />
          <Stat label="Kırmızı uyarı" value={r.assessments.kirmizi} tone={colors.red} />
        </Row>
        <Row>
          <Stat label="Acil başvuru" value={r.erVisits} />
          <Stat label="30g yeniden yatış" value={r.readmissions30d} />
          <Stat label="Acil yönetimi" value={`${r.emergencyEvents.success}/${r.emergencyEvents.total}`} tone={colors.green} />
        </Row>
        <Small>
          İlaç kayıtları: {r.medication.total} · geç {r.medication.late} · atlanan {r.medication.skipped} · çift {r.medication.duplicates}
        </Small>
      </Card>

      <Button title="PDF raporu oluştur ve paylaş" icon="document-text" onPress={pdf} loading={busy} size="lg" />
      <Small>Rapor: hasta özeti, ilaçlar, izlem değerleri, beslenme, erken uyarı olayları ve ölçek sonuçları.</Small>

      <Section title="Olay kaydı (araştırma çıktıları)">
        <Card>
          <ChipGroup options={(['acil_basvuru', 'yeniden_yatis', 'ilac_hatasi'] as OutcomeEventKind[]).map((k) => ({ value: k, label: OUTCOME_LABEL[k] }))} value={kind} onChange={(v) => setKind(v as OutcomeEventKind)} />
          <Field label="Açıklama" value={note} onChangeText={setNote} placeholder="Neden, nerede, sonuç…" />
          <Button
            title="Olayı kaydet"
            icon="add"
            variant="secondary"
            onPress={() => {
              state.addOutcome({ kind, note: note || undefined });
              setNote('');
            }}
          />
        </Card>
        {[...state.outcomes].reverse().slice(0, 10).map((o) => (
          <Card key={o.id}>
            <Row>
              <View style={{ flex: 1 }}>
                <P style={{ fontWeight: '700' }}>
                  {OUTCOME_LABEL[o.kind]}
                  {o.success !== undefined ? (o.success ? ' · düzeldi' : ' · ileri yardım') : ''}
                </P>
                <Small>
                  {formatDateTime(o.at)}
                  {o.note ? ` · ${o.note}` : ''}
                </Small>
              </View>
              <Pressable accessibilityLabel="Sil" onPress={() => state.removeOutcome(o.id)}>
                <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
              </Pressable>
            </Row>
          </Card>
        ))}
      </Section>

      <Section title="Ölçekler">
        <ListItem icon="ribbon" title="Bakım öz-yeterliliği" onPress={() => router.push('/olcek/oz-yeterlilik')} />
        <ListItem icon="battery-half" title="Bakım yükü" onPress={() => router.push('/olcek/bakim-yuku')} />
        <ListItem icon="star" title="Uygulama memnuniyeti" subtitle={r.satisfaction !== undefined ? `Son puan: ${r.satisfaction}` : undefined} onPress={() => router.push('/olcek/memnuniyet')} />
        <ListItem icon="heart-circle" title="CPR bilgi testi" onPress={() => router.push('/egitim/sinav/cpr')} />
      </Section>

      <Section title="Araştırma">
        <Button title="Anonim özet veriyi dışa aktar (JSON)" variant="ghost" icon="share-outline" onPress={exportJson} />
        <Small>Dışa aktarılan veride ad, adres veya telefon bulunmaz; yalnızca katılımcı kodu ({state.settings.participantCode ?? 'tanımsız'}) kullanılır.</Small>
      </Section>
    </Screen>
  );
}
