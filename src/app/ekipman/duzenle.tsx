import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { notify } from '@/core/dialog';
import { useStore } from '@/core/store';
import { Button, ChipGroup, Field, Row, Screen, Section } from '@/core/ui';
import { parseUserDate, toUserDate } from '@/domain/time';
import type { EquipmentItem } from '@/domain/types';

const CATS: { value: EquipmentItem['category']; label: string }[] = [
  { value: 'solunum', label: 'Solunum' },
  { value: 'beslenme', label: 'Beslenme' },
  { value: 'izlem', label: 'İzlem' },
  { value: 'sarf', label: 'Sarf' },
  { value: 'enerji', label: 'Enerji' },
];

const n = (s: string) => (s.trim() === '' ? undefined : parseFloat(s.replace(',', '.')));
const s_ = (v?: number) => (v === undefined ? '' : String(v));

export default function EquipmentEdit() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const existing = useStore((s) => s.equipment.find((e) => e.id === id));
  const upsert = useStore((s) => s.upsertEquipment);
  const remove = useStore((s) => s.removeEquipment);
  const [name, setName] = useState(existing?.name ?? '');
  const [category, setCategory] = useState<EquipmentItem['category']>(existing?.category ?? 'sarf');
  const [qty, setQty] = useState(s_(existing?.quantity));
  const [min, setMin] = useState(s_(existing?.minQuantity));
  const [unit, setUnit] = useState(existing?.unit ?? '');
  const [battery, setBattery] = useState(s_(existing?.batteryPercent));
  const [fill, setFill] = useState(s_(existing?.fillPercent));
  const [service, setService] = useState(toUserDate(existing?.nextServiceDate));
  const [contact, setContact] = useState(existing?.serviceContact ?? '');

  const save = () => {
    if (!name.trim()) return notify('Ad gerekli');
    const nextServiceDate = service ? parseUserDate(service) : undefined;
    if (service && !nextServiceDate) return notify('Tarih biçimi', 'GG.AA.YYYY');
    upsert({
      id: existing?.id,
      name: name.trim(),
      category,
      quantity: n(qty),
      minQuantity: n(min),
      unit: unit || undefined,
      batteryPercent: n(battery),
      fillPercent: n(fill),
      nextServiceDate,
      serviceContact: contact || undefined,
    });
    router.back();
  };

  return (
    <Screen footer={<Button title="Kaydet" icon="checkmark" onPress={save} size="lg" />}>
      <Stack.Screen options={{ title: existing ? 'Malzemeyi düzenle' : 'Yeni malzeme' }} />
      <Section title="Bilgi">
        <Field label="Ad" value={name} onChangeText={setName} placeholder="Örn. Aspirasyon kateteri 8 Fr" />
        <ChipGroup options={CATS} value={category} onChange={(v) => setCategory(v as EquipmentItem['category'])} />
      </Section>
      <Section title="Stok (sarf malzeme)">
        <Row>
          <Field label="Mevcut" value={qty} onChangeText={setQty} keyboardType="number-pad" flex />
          <Field label="En az" value={min} onChangeText={setMin} keyboardType="number-pad" flex />
          <Field label="Birim" value={unit} onChangeText={setUnit} placeholder="adet" flex />
        </Row>
      </Section>
      <Section title="Cihaz durumu">
        <Row>
          <Field label="Batarya %" value={battery} onChangeText={setBattery} keyboardType="number-pad" flex />
          <Field label="Tüp doluluk %" value={fill} onChangeText={setFill} keyboardType="number-pad" flex />
        </Row>
        <Field label="Sonraki bakım tarihi" value={service} onChangeText={setService} placeholder="GG.AA.YYYY" />
        <Field label="Teknik servis telefonu" value={contact} onChangeText={setContact} keyboardType="phone-pad" />
      </Section>
      {existing ? (
        <Button
          title="Sil"
          variant="danger"
          icon="trash"
          onPress={() => {
            remove(existing.id);
            router.back();
          }}
        />
      ) : null}
    </Screen>
  );
}
