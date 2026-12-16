import { Stack } from 'expo-router';
import { useState } from 'react';

import { useStore } from '@/core/store';
import { Button, Callout, Card, ChipGroup, Field, H3, P, Screen, Section, Small } from '@/core/ui';
import { handoverSummary } from '@/domain/medication';
import { formatDateTime } from '@/domain/time';
import { useDoseSlots } from '@/features/hooks';

/** Bakımverenler arası ilaç/bakım devri */
export default function Handover() {
  const caregivers = useStore((s) => s.settings.caregivers);
  const active = useStore((s) => s.settings.activeCaregiver);
  const handovers = useStore((s) => s.handovers);
  const addHandover = useStore((s) => s.addHandover);
  const updateSettings = useStore((s) => s.updateSettings);
  const slots = useDoseSlots();
  const [to, setTo] = useState<string | undefined>(caregivers.find((c) => c !== active));
  const [note, setNote] = useState('');
  const summary = handoverSummary(slots);

  const save = () => {
    if (!to) return;
    addHandover({ from: active ?? 'Bilinmiyor', to, note, pendingSummary: summary });
    updateSettings({ activeCaregiver: to });
    setNote('');
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Bakımveren devri' }} />
      <Card>
        <H3>Şu anki durum</H3>
        <P>{summary || 'Bugün için planlı doz yok.'}</P>
      </Card>
      {caregivers.length < 2 ? (
        <Callout tone="info">Devir için Ayarlar › Bakımverenler bölümünden en az iki kişi ekleyin.</Callout>
      ) : (
        <Card>
          <Small>Devreden: {active ?? '-'}</Small>
          <Small>Devralan</Small>
          <ChipGroup options={caregivers.filter((c) => c !== active).map((c) => ({ value: c, label: c }))} value={to} onChange={(v) => setTo(v as string)} />
          <Field label="Devir notu" value={note} onChangeText={setNote} multiline placeholder="Gece 2 kez aspirasyon yapıldı, 03:00’te ateş 37.8…" />
          <Button title="Devri kaydet" icon="swap-horizontal" onPress={save} disabled={!to} />
        </Card>
      )}
      <Section title="Geçmiş devirler">
        {handovers.length === 0 ? <Small>Kayıt yok.</Small> : null}
        {handovers.slice(0, 20).map((h) => (
          <Card key={h.id}>
            <P style={{ fontWeight: '700' }}>
              {h.from} → {h.to}
            </P>
            <Small>{formatDateTime(h.at)}</Small>
            {h.note ? <P>{h.note}</P> : null}
            <Small>{h.pendingSummary}</Small>
          </Card>
        ))}
      </Section>
    </Screen>
  );
}
