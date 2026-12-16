import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { confirmAsk, notify } from '@/core/dialog';

import { VITAL_LABEL } from '@/core/services/report';
import { useStore } from '@/core/store';
import { colors } from '@/core/theme';
import { Button, Card, ChipGroup, Field, H3, ListItem, P, Row, Screen, Section, Small, Toggle, type IconName } from '@/core/ui';
import { addDays, dayKey, formatDateTime } from '@/domain/time';
import type { VitalKind } from '@/domain/types';
import { TrendChart } from '@/features/TrendChart';

const KINDS: { kind: VitalKind; icon: IconName; unit?: string; numeric: boolean }[] = [
  { kind: 'spo2', icon: 'heart-half', unit: '%', numeric: true },
  { kind: 'solunum', icon: 'cloud-outline', unit: '/dk', numeric: true },
  { kind: 'nabiz', icon: 'heart', unit: '/dk', numeric: true },
  { kind: 'ates', icon: 'thermometer', unit: '°C', numeric: true },
  { kind: 'aspirasyon', icon: 'water', unit: 'kez', numeric: true },
  { kind: 'oksijen', icon: 'flame-outline', unit: 'saat', numeric: true },
  { kind: 'ventilator', icon: 'hardware-chip-outline', unit: 'saat', numeric: true },
  { kind: 'uyku', icon: 'moon', unit: 'saat', numeric: true },
  { kind: 'nobet', icon: 'flash', unit: 'dk', numeric: true },
  { kind: 'disari_cikis', icon: 'ellipse-outline', numeric: false },
];

const SECRETION_COLOR = ['berrak', 'beyaz', 'sarı', 'yeşil', 'kanlı'].map((v) => ({ value: v, label: v }));
const SECRETION_TYPE = ['akıcı', 'koyu', 'yapışkan'].map((v) => ({ value: v, label: v }));
const STOOL = ['normal', 'sert', 'sulu', 'yok'].map((v) => ({ value: v, label: v }));
const URINE = ['olağan', 'azaldı', 'koyu'].map((v) => ({ value: v, label: v }));

export default function IzlemScreen() {
  const router = useRouter();
  const vitals = useStore((s) => s.vitals);
  const addVital = useStore((s) => s.addVital);
  const removeVital = useStore((s) => s.removeVital);
  const baseline = useStore((s) => s.profile?.baseline);
  const [kind, setKind] = useState<VitalKind>('spo2');
  const [value, setValue] = useState('');
  const [note, setNote] = useState('');
  const [details, setDetails] = useState<Record<string, string | boolean>>({});
  const meta = KINDS.find((k) => k.kind === kind)!;

  const save = () => {
    const num = value ? parseFloat(value.replace(',', '.')) : undefined;
    if (meta.numeric && (num === undefined || Number.isNaN(num))) {
      notify('Değer girin', `${VITAL_LABEL[kind]} için sayısal bir değer girin.`);
      return;
    }
    addVital({ kind, value: num, details: Object.keys(details).length ? details : undefined, note: note || undefined });
    setValue('');
    setNote('');
    setDetails({});
    // Kritik değerlerde erken uyarıya yönlendir
    const red = baseline?.redSpo2 ?? 90;
    if ((kind === 'spo2' && num !== undefined && num < red) || (kind === 'nobet' && (num ?? 0) >= 5) || (kind === 'ates' && (num ?? 0) >= 38)) {
      confirmAsk('Dikkat', 'Girdiğiniz değer uyarı sınırında. Erken uyarı değerlendirmesi yapmak ister misiniz?', 'Değerlendir', 'Hayır').then(
        (ok) => ok && router.push('/erken-uyari'),
      );
    }
  };

  const trend = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => addDays(new Date(), -6 + i));
    const avg = (k: VitalKind, d: Date) => {
      const v = vitals.filter((x) => x.kind === k && x.value !== undefined && dayKey(new Date(x.at)) === dayKey(d)).map((x) => x.value!);
      return v.length ? v.reduce((a, b) => a + b, 0) / v.length : undefined;
    };
    const label = (d: Date) => `${d.getDate()}`;
    return {
      spo2: days.map((d) => ({ label: label(d), value: avg('spo2', d) })),
      resp: days.map((d) => ({ label: label(d), value: avg('solunum', d) })),
      suction: days.map((d) => ({ label: label(d), value: avg('aspirasyon', d) })),
    };
  }, [vitals]);

  const recent = [...vitals].reverse().slice(0, 15);

  return (
    <Screen>
      <Card>
        <H3>Yeni kayıt</H3>
        <ChipGroup options={KINDS.map((k) => ({ value: k.kind, label: VITAL_LABEL[k.kind] }))} value={kind} onChange={(v) => { setKind(v as VitalKind); setDetails({}); }} />
        {meta.numeric && (
          <Field
            label={`${VITAL_LABEL[kind]}`}
            value={value}
            onChangeText={setValue}
            keyboardType="decimal-pad"
            placeholder={kind === 'spo2' ? `Olağan: ${baseline?.usualSpo2 ?? '—'}` : ''}
          />
        )}
        {kind === 'aspirasyon' && (
          <>
            <Small>Sekresyon rengi</Small>
            <ChipGroup options={SECRETION_COLOR} value={details.renk as string} onChange={(v) => setDetails({ ...details, renk: v as string })} />
            <Small>Kıvam</Small>
            <ChipGroup options={SECRETION_TYPE} value={details.kivam as string} onChange={(v) => setDetails({ ...details, kivam: v as string })} />
          </>
        )}
        {kind === 'disari_cikis' && (
          <>
            <Small>Dışkı</Small>
            <ChipGroup options={STOOL} value={details.diski as string} onChange={(v) => setDetails({ ...details, diski: v as string })} />
            <Small>İdrar</Small>
            <ChipGroup options={URINE} value={details.idrar as string} onChange={(v) => setDetails({ ...details, idrar: v as string })} />
            <Toggle label="Karında şişlik / kusma / reflü bulgusu" value={!!details.gis} onChange={(v) => setDetails({ ...details, gis: v })} />
          </>
        )}
        {kind === 'nobet' && (
          <Toggle label="Kurtarma ilacı verildi" value={!!details.kurtarma} onChange={(v) => setDetails({ ...details, kurtarma: v })} />
        )}
        <Field label="Not (isteğe bağlı)" value={note} onChangeText={setNote} />
        <Button title="Kaydet" icon="save-outline" onPress={save} />
      </Card>

      <Row>
        <View style={{ flex: 1 }}>
          <ListItem icon="nutrition" title="Beslenme toleransı" onPress={() => router.push('/beslenme')} iconColor={colors.green} iconBg={colors.greenSoft} />
        </View>
      </Row>
      <ListItem icon="alert-circle" title="Erken uyarı değerlendirmesi" subtitle="Çocuğum kötüleşiyor mu?" onPress={() => router.push('/erken-uyari')} iconColor={colors.yellow} iconBg={colors.yellowSoft} />

      <Section title="Son 7 gün">
        <Card>
          <P style={{ fontWeight: '700' }}>Satürasyon (günlük ort.)</P>
          <TrendChart data={trend.spo2} min={80} max={100} reference={baseline?.usualSpo2} unit="%" />
        </Card>
        <Card>
          <P style={{ fontWeight: '700' }}>Solunum sayısı</P>
          <TrendChart data={trend.resp} min={0} max={60} reference={baseline?.usualRespRate} color={colors.accent} />
        </Card>
        <Card>
          <P style={{ fontWeight: '700' }}>Aspirasyon sayısı</P>
          <TrendChart data={trend.suction} min={0} max={20} reference={baseline?.usualSuctionPerDay} color={colors.purple} />
        </Card>
      </Section>

      <Section title="Son kayıtlar">
        {recent.length === 0 ? <Small>Henüz kayıt yok.</Small> : null}
        {recent.map((v) => (
          <Card key={v.id}>
            <Row>
              <View style={{ flex: 1 }}>
                <P style={{ fontWeight: '600' }}>
                  {VITAL_LABEL[v.kind]}
                  {v.value !== undefined ? `: ${v.value}` : ''}
                </P>
                <Small>
                  {formatDateTime(v.at)}
                  {v.details ? ` · ${Object.entries(v.details).map(([k, x]) => `${k}: ${x === true ? 'evet' : x}`).join(', ')}` : ''}
                  {v.note ? ` · ${v.note}` : ''}
                </Small>
              </View>
              <Pressable accessibilityLabel="Kaydı sil" onPress={() => removeVital(v.id)}>
                <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
              </Pressable>
            </Row>
          </Card>
        ))}
      </Section>
    </Screen>
  );
}
