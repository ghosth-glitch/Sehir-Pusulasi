import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { notify } from '@/core/dialog';
import { useStore } from '@/core/store';
import { Button, ChipGroup, Field, Row, Screen, Section, Small, Toggle } from '@/core/ui';
import { isValidTime, parseUserDate, toUserDate } from '@/domain/time';
import type { MedRoute, Medication } from '@/domain/types';

const ROUTES: { value: MedRoute; label: string }[] = [
  { value: 'oral', label: 'Ağızdan' },
  { value: 'ng', label: 'NG' },
  { value: 'peg', label: 'PEG' },
  { value: 'nebul', label: 'Nebül' },
  { value: 'inhaler', label: 'İnhaler' },
  { value: 'rektal', label: 'Rektal' },
  { value: 'cilt', label: 'Cilt' },
  { value: 'diger', label: 'Diğer' },
];

const TRI: { value: 'evet' | 'hayir' | 'bilinmiyor'; label: string }[] = [
  { value: 'evet', label: 'Evet' },
  { value: 'hayir', label: 'Hayır' },
  { value: 'bilinmiyor', label: 'Bilinmiyor' },
];
const toTri = (b?: boolean) => (b === undefined ? 'bilinmiyor' : b ? 'evet' : 'hayir');
const fromTri = (v: string) => (v === 'bilinmiyor' ? undefined : v === 'evet');

export default function MedEdit() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const existing = useStore((s) => s.medications.find((m) => m.id === id));
  const upsert = useStore((s) => s.upsertMedication);
  const remove = useStore((s) => s.removeMedication);

  const [m, setM] = useState<Omit<Medication, 'id'> & { id?: string }>(
    existing ?? { name: '', dose: '', route: 'oral', times: [], active: true },
  );
  const [times, setTimes] = useState((existing?.times ?? []).join(', '));
  const [endDate, setEndDate] = useState(toUserDate(existing?.prescriptionEndDate));
  const set = <K extends keyof Medication>(k: K, v: Medication[K]) => setM((x) => ({ ...x, [k]: v }));

  const save = () => {
    const parsedTimes = times
      .split(/[,\s]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => (/^\d:\d\d$/.test(t) ? `0${t}` : t));
    if (!m.name.trim() || !m.dose.trim()) return notify('Eksik bilgi', 'İlaç adı ve dozu gerekli.');
    if (!parsedTimes.length || parsedTimes.some((t) => !isValidTime(t))) return notify('Saat biçimi', 'Saatleri 08:00, 20:00 biçiminde girin.');
    const prescriptionEndDate = endDate ? parseUserDate(endDate) : undefined;
    if (endDate && !prescriptionEndDate) return notify('Tarih biçimi', 'GG.AA.YYYY biçiminde girin.');
    upsert({ ...m, name: m.name.trim(), times: Array.from(new Set(parsedTimes)).sort(), prescriptionEndDate });
    router.back();
  };

  return (
    <Screen footer={<Button title="Kaydet" icon="checkmark" onPress={save} size="lg" />}>
      <Stack.Screen options={{ title: existing ? 'İlacı düzenle' : 'Yeni ilaç' }} />
      <Section title="Temel bilgi">
        <Field label="İlaç adı" value={m.name} onChangeText={(v) => set('name', v)} />
        <Field label="Doz" value={m.dose} onChangeText={(v) => set('dose', v)} placeholder="Örn. 2 ml, 5 mg" />
        <ChipGroup options={ROUTES} value={m.route} onChange={(v) => set('route', v as MedRoute)} />
        <Field label="Saatler" value={times} onChangeText={setTimes} placeholder="08:00, 20:00" hint="Virgülle ayırın. Hatırlatıcılar bu saatlere kurulur." />
        <Field label="Bu ilacı neden kullanıyor?" value={m.reason ?? ''} onChangeText={(v) => set('reason', v)} multiline />
      </Section>
      <Section title="Uygulama güvenliği">
        <Small>Ezilebilir mi?</Small>
        <ChipGroup options={TRI} value={toTri(m.crushable)} onChange={(v) => set('crushable', fromTri(v as string))} />
        <Small>Tüpten verilebilir mi?</Small>
        <ChipGroup options={TRI} value={toTri(m.viaTube)} onChange={(v) => set('viaTube', fromTri(v as string))} />
        <Field
          label="Beslenmeyle arası (dk)"
          value={m.feedingGapMinutes ? String(m.feedingGapMinutes) : ''}
          onChangeText={(v) => set('feedingGapMinutes', parseInt(v, 10) || undefined)}
          keyboardType="number-pad"
          hint="Aç karnına verilmesi gereken ilaçlar için."
        />
        <Field label="Atlanan dozda ne yapılır?" value={m.missedDoseRule ?? ''} onChangeText={(v) => set('missedDoseRule', v)} multiline />
        <Field label="Kusma olursa tekrar verilir mi?" value={m.vomitRule ?? ''} onChangeText={(v) => set('vomitRule', v)} multiline />
        <Field label="Yan etkiler" value={m.sideEffects ?? ''} onChangeText={(v) => set('sideEffects', v)} multiline />
        <Field label="Kırmızı bayraklar" value={m.redFlags ?? ''} onChangeText={(v) => set('redFlags', v)} multiline />
      </Section>
      <Section title="Reçete ve stok">
        <Row>
          <Field label="Reçete bitişi" value={endDate} onChangeText={setEndDate} placeholder="GG.AA.YYYY" flex />
          <Field
            label="Kalan doz"
            value={m.stockDoses !== undefined ? String(m.stockDoses) : ''}
            onChangeText={(v) => set('stockDoses', v ? parseInt(v, 10) || 0 : undefined)}
            keyboardType="number-pad"
            flex
          />
        </Row>
        <Toggle label="Aktif ilaç" description="Pasif ilaçlar plana ve hatırlatıcılara eklenmez." value={m.active} onChange={(v) => set('active', v)} />
      </Section>
      {existing && (
        <Button
          title="İlacı sil"
          variant="danger"
          icon="trash"
          onPress={() => {
            remove(existing.id);
            router.dismissTo('/ilaclar');
          }}
        />
      )}
    </Screen>
  );
}
