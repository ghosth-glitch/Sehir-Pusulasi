import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';

import { uid } from '@/core/id';
import { notify } from '@/core/dialog';
import { useStore } from '@/core/store';
import { colors } from '@/core/theme';
import { Button, Card, ChipGroup, Field, H3, Row, Screen, Section, Small, Toggle } from '@/core/ui';
import { parseUserDate, toUserDate } from '@/domain/time';
import type { ChildProfile, Contact, FeedingRoute, MobilityLevel, RespiratorySupport } from '@/domain/types';
import { CONTACT_ROLES, FEEDING_OPTIONS, MOBILITY_OPTIONS, RESP_OPTIONS } from '@/features/profileOptions';

const EMPTY: ChildProfile = {
  name: '',
  respiratorySupport: [],
  feedingRoute: 'oral',
  mobility: 'tam_bagimli',
  allergies: [],
  seizurePlan: { hasSeizureHistory: false },
  baseline: {},
  contacts: [],
};

const num = (s: string): number | undefined => {
  const n = parseFloat(s.replace(',', '.'));
  return Number.isNaN(n) ? undefined : n;
};
const str = (n: number | undefined) => (n === undefined ? '' : String(n));

export default function ProfileEdit() {
  const router = useRouter();
  const existing = useStore((s) => s.profile);
  const saveProfile = useStore((s) => s.saveProfile);
  const [p, setP] = useState<ChildProfile>(existing ?? EMPTY);
  const [birth, setBirth] = useState(toUserDate(existing?.birthDate));
  const [discharge, setDischarge] = useState(toUserDate(existing?.dischargeDate));
  const [allergies, setAllergies] = useState((existing?.allergies ?? []).join(', '));

  const set = <K extends keyof ChildProfile>(k: K, v: ChildProfile[K]) => setP((x) => ({ ...x, [k]: v }));
  const setBase = (k: keyof ChildProfile['baseline'], v: string | number | undefined) =>
    setP((x) => ({ ...x, baseline: { ...x.baseline, [k]: v } }));
  const setSeizure = (patch: Partial<ChildProfile['seizurePlan']>) => setP((x) => ({ ...x, seizurePlan: { ...x.seizurePlan, ...patch } }));
  const setContact = (id: string, patch: Partial<Contact>) =>
    setP((x) => ({ ...x, contacts: x.contacts.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));

  const save = () => {
    if (!p.name.trim()) {
      notify('Ad gerekli', 'Çocuğunuzun adını girin.');
      return;
    }
    const birthDate = birth ? parseUserDate(birth) : undefined;
    const dischargeDate = discharge ? parseUserDate(discharge) : undefined;
    if ((birth && !birthDate) || (discharge && !dischargeDate)) {
      notify('Tarih biçimi', 'Tarihleri GG.AA.YYYY biçiminde girin.');
      return;
    }
    saveProfile({
      ...p,
      name: p.name.trim(),
      birthDate,
      dischargeDate,
      allergies: allergies.split(',').map((a) => a.trim()).filter(Boolean),
      contacts: p.contacts.filter((c) => c.name.trim() || c.phone.trim()),
    });
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const hasTrach = p.respiratorySupport.includes('trakeostomi');
  const hasVent = p.respiratorySupport.some((r) => r === 'homevent' || r === 'bipap' || r === 'cpap');

  return (
    <Screen footer={<Button title="Kaydet" icon="checkmark" onPress={save} size="lg" />}>
      <Stack.Screen options={{ title: existing ? 'Profili düzenle' : 'Çocuğumun profili' }} />

      <Section title="Kimlik ve tanı">
        <Field label="Ad" value={p.name} onChangeText={(v) => set('name', v)} />
        <Row>
          <Field label="Doğum tarihi" value={birth} onChangeText={setBirth} placeholder="GG.AA.YYYY" flex />
          <Field label="Kilo (kg)" value={str(p.weightKg)} onChangeText={(v) => set('weightKg', num(v))} keyboardType="decimal-pad" flex />
        </Row>
        <Field label="Tanı" value={p.diagnosis ?? ''} onChangeText={(v) => set('diagnosis', v)} />
        <Field label="Nörolojik durum özeti" value={p.neuroSummary ?? ''} onChangeText={(v) => set('neuroSummary', v)} multiline />
        <Field label="Alerjiler (virgülle ayırın)" value={allergies} onChangeText={setAllergies} placeholder="Yoksa boş bırakın" />
        <Field label="Taburculuk tarihi" value={discharge} onChangeText={setDischarge} placeholder="GG.AA.YYYY" hint="48-72. saat, 7., 14. ve 30. gün takipleri bu tarihten planlanır." />
      </Section>

      <Section title="Solunum desteği">
        <ChipGroup multi options={RESP_OPTIONS} value={p.respiratorySupport} onChange={(v) => set('respiratorySupport', v as RespiratorySupport[])} />
        {hasTrach && <Field label="Kanül tipi/boyu" value={p.trachSize ?? ''} onChangeText={(v) => set('trachSize', v)} placeholder="Örn. 4.5 kafsız" />}
        {hasVent && <Field label="Cihaz ayarları (ekibin yazdığı)" value={p.ventilatorSettings ?? ''} onChangeText={(v) => set('ventilatorSettings', v)} multiline />}
        {p.respiratorySupport.includes('oksijen') && (
          <Field label="Oksijen akışı (L/dk)" value={str(p.oxygenFlowLpm)} onChangeText={(v) => set('oxygenFlowLpm', num(v))} keyboardType="decimal-pad" />
        )}
      </Section>

      <Section title="Beslenme ve hareket">
        <ChipGroup options={FEEDING_OPTIONS} value={p.feedingRoute} onChange={(v) => set('feedingRoute', v as FeedingRoute)} />
        {p.feedingRoute !== 'oral' && <Field label="Tüp boyu" value={p.tubeSize ?? ''} onChangeText={(v) => set('tubeSize', v)} />}
        <ChipGroup options={MOBILITY_OPTIONS} value={p.mobility} onChange={(v) => set('mobility', v as MobilityLevel)} />
        <Field label="Pozisyonlama gereksinimleri" value={p.positioningNeeds ?? ''} onChangeText={(v) => set('positioningNeeds', v)} multiline />
      </Section>

      <Section title="Çocuğumun “normal hali”">
        <Small>Erken uyarı sistemi bu değerleri kişisel eşik olarak kullanır. Değerleri sağlık ekibinizle birlikte belirleyin.</Small>
        <Row>
          <Field label="Olağan SpO₂ (%)" value={str(p.baseline.usualSpo2)} onChangeText={(v) => setBase('usualSpo2', num(v))} keyboardType="number-pad" flex />
          <Field label="Kırmızı eşik SpO₂" value={str(p.baseline.redSpo2)} onChangeText={(v) => setBase('redSpo2', num(v))} keyboardType="number-pad" flex />
        </Row>
        <Row>
          <Field label="Olağan solunum (/dk)" value={str(p.baseline.usualRespRate)} onChangeText={(v) => setBase('usualRespRate', num(v))} keyboardType="number-pad" flex />
          <Field label="Olağan nabız (/dk)" value={str(p.baseline.usualHeartRate)} onChangeText={(v) => setBase('usualHeartRate', num(v))} keyboardType="number-pad" flex />
        </Row>
        <Field label="Günlük olağan aspirasyon sayısı" value={str(p.baseline.usualSuctionPerDay)} onChangeText={(v) => setBase('usualSuctionPerDay', num(v))} keyboardType="number-pad" />
        <Field label="Olağan sekresyon" value={p.baseline.usualSecretion ?? ''} onChangeText={(v) => setBase('usualSecretion', v)} placeholder="Renk, kıvam, miktar" />
        <Field label="Uyku düzeni" value={p.baseline.sleepPattern ?? ''} onChangeText={(v) => setBase('sleepPattern', v)} />
        <Field label="Günlük tolere ettiği beslenme (ml)" value={str(p.baseline.dailyFeedingToleranceMl)} onChangeText={(v) => setBase('dailyFeedingToleranceMl', num(v))} keyboardType="number-pad" />
        <Field label="Tipik davranışı" value={p.baseline.typicalBehaviour ?? ''} onChangeText={(v) => setBase('typicalBehaviour', v)} multiline />
      </Section>

      <Section title="Nöbet acil planı">
        <Toggle label="Nöbet öyküsü var" value={p.seizurePlan.hasSeizureHistory} onChange={(v) => setSeizure({ hasSeizureHistory: v })} />
        {p.seizurePlan.hasSeizureHistory && (
          <>
            <Field label="Nöbet nasıl görünür?" value={p.seizurePlan.description ?? ''} onChangeText={(v) => setSeizure({ description: v })} multiline />
            <Field label="Kurtarma ilacı ve dozu" value={p.seizurePlan.rescueMedication ?? ''} onChangeText={(v) => setSeizure({ rescueMedication: v })} />
            <Row>
              <Field label="İlaç kaçıncı dk?" value={str(p.seizurePlan.rescueAfterMinutes)} onChangeText={(v) => setSeizure({ rescueAfterMinutes: num(v) })} keyboardType="number-pad" flex />
              <Field label="112 kaçıncı dk?" value={str(p.seizurePlan.callEmergencyAfterMinutes)} onChangeText={(v) => setSeizure({ callEmergencyAfterMinutes: num(v) })} keyboardType="number-pad" flex />
            </Row>
          </>
        )}
      </Section>

      <Section title="Acil bilgi">
        <Field label="Adres" value={p.address ?? ''} onChangeText={(v) => set('address', v)} multiline />
        <Field label="Ebeveyn telefonu" value={p.parentPhone ?? ''} onChangeText={(v) => set('parentPhone', v)} keyboardType="phone-pad" />
      </Section>

      <Section title="İletişim listesi">
        {p.contacts.map((c) => (
          <Card key={c.id}>
            <Row>
              <H3 style={{ flex: 1 }}>Kişi</H3>
              <Pressable accessibilityLabel="Kişiyi sil" onPress={() => set('contacts', p.contacts.filter((x) => x.id !== c.id))}>
                <Ionicons name="trash-outline" size={20} color={colors.red} />
              </Pressable>
            </Row>
            <ChipGroup options={CONTACT_ROLES} value={c.role} onChange={(v) => setContact(c.id, { role: v as Contact['role'] })} />
            <Field label="Ad / kurum" value={c.name} onChangeText={(v) => setContact(c.id, { name: v })} />
            <Field label="Telefon" value={c.phone} onChangeText={(v) => setContact(c.id, { phone: v })} keyboardType="phone-pad" />
          </Card>
        ))}
        <Button
          title="Kişi ekle"
          icon="person-add-outline"
          variant="secondary"
          onPress={() => set('contacts', [...p.contacts, { id: uid(), role: 'hemsire', name: '', phone: '' }])}
        />
      </Section>
    </Screen>
  );
}
