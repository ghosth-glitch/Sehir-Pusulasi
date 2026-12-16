import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable } from 'react-native';

import { notify } from '@/core/dialog';
import { uid } from '@/core/id';
import { useStore } from '@/core/store';
import { colors } from '@/core/theme';
import { Button, Card, ChipGroup, Field, Row, Screen, Small } from '@/core/ui';
import { isValidTime, minutesOfDay } from '@/domain/time';
import type { FeedingSlot } from '@/domain/types';

type Draft = { id: string; time: string; amountMl: string; method: FeedingSlot['method']; rateMlH: string; flushMl: string };

const METHODS = [
  { value: 'bolus' as const, label: 'Bolus' },
  { value: 'pompa' as const, label: 'Pompa' },
  { value: 'oral' as const, label: 'Ağızdan' },
];

export default function FeedingPlanEdit() {
  const router = useRouter();
  const plan = useStore((s) => s.feedingPlan);
  const setPlan = useStore((s) => s.setFeedingPlan);
  const [rows, setRows] = useState<Draft[]>(
    plan.map((p) => ({ id: p.id, time: p.time, amountMl: String(p.amountMl), method: p.method, rateMlH: p.rateMlH ? String(p.rateMlH) : '', flushMl: p.flushMl ? String(p.flushMl) : '' })),
  );
  const upd = (id: string, patch: Partial<Draft>) => setRows((r) => r.map((x) => (x.id === id ? { ...x, ...patch } : x)));

  const save = () => {
    const out: FeedingSlot[] = [];
    for (const r of rows) {
      const amount = parseFloat(r.amountMl);
      if (!isValidTime(r.time) || Number.isNaN(amount)) return notify('Eksik bilgi', 'Her öğün için SS:DD saat ve ml miktar girin.');
      out.push({
        id: r.id,
        time: r.time,
        amountMl: amount,
        method: r.method,
        rateMlH: r.rateMlH ? parseFloat(r.rateMlH) : undefined,
        flushMl: r.flushMl ? parseFloat(r.flushMl) : undefined,
      });
    }
    setPlan(out.sort((a, b) => minutesOfDay(a.time) - minutesOfDay(b.time)));
    router.back();
  };

  return (
    <Screen footer={<Button title="Kaydet" icon="checkmark" onPress={save} size="lg" />}>
      <Stack.Screen options={{ title: 'Beslenme planı' }} />
      <Small>Planı diyetisyen/hekiminizin önerisine göre girin. Her öğün bakım planına ve hatırlatıcılara eklenir.</Small>
      {rows.map((r, i) => (
        <Card key={r.id}>
          <Row>
            <Small style={{ flex: 1, fontWeight: '700' }}>Öğün {i + 1}</Small>
            <Pressable accessibilityLabel="Öğünü sil" onPress={() => setRows(rows.filter((x) => x.id !== r.id))}>
              <Ionicons name="trash-outline" size={20} color={colors.red} />
            </Pressable>
          </Row>
          <Row>
            <Field label="Saat" value={r.time} onChangeText={(v) => upd(r.id, { time: v })} placeholder="08:00" flex />
            <Field label="Miktar (ml)" value={r.amountMl} onChangeText={(v) => upd(r.id, { amountMl: v })} keyboardType="decimal-pad" flex />
            <Field label="Flush (ml)" value={r.flushMl} onChangeText={(v) => upd(r.id, { flushMl: v })} keyboardType="decimal-pad" flex />
          </Row>
          <ChipGroup options={METHODS} value={r.method} onChange={(v) => upd(r.id, { method: v as FeedingSlot['method'] })} />
          {r.method === 'pompa' && <Field label="Pompa hızı (ml/saat)" value={r.rateMlH} onChangeText={(v) => upd(r.id, { rateMlH: v })} keyboardType="decimal-pad" />}
        </Card>
      ))}
      <Button
        title="Öğün ekle"
        icon="add"
        variant="secondary"
        onPress={() => setRows([...rows, { id: uid(), time: '', amountMl: '', method: 'bolus', rateMlH: '', flushMl: '' }])}
      />
    </Screen>
  );
}
