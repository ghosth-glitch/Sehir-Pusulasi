import { Stack, useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { confirmAsk } from '@/core/dialog';

import { useStore } from '@/core/store';
import { colors, radius, spacing } from '@/core/theme';
import { Badge, Button, Callout, EmptyState, ListItem, Row, Screen, Section, Small } from '@/core/ui';
import { feedingConflicts, guardDose, type DoseSlot } from '@/domain/medication';
import type { DoseStatus } from '@/domain/types';
import { useAlerts, useDoseSlots } from '@/features/hooks';

const STATE_META = {
  bekliyor: { label: 'Bekliyor', color: colors.textMuted, bg: colors.bg },
  zamani_geldi: { label: 'Zamanı geldi', color: colors.blue, bg: colors.blueSoft },
  gecikti: { label: 'Gecikti', color: colors.red, bg: colors.redSoft },
  verildi: { label: 'Verildi', color: colors.green, bg: colors.greenSoft },
  atlandi: { label: 'Atlandı', color: colors.yellow, bg: colors.yellowSoft },
} as const;

function confirm(title: string, message: string, onOk: () => void, okText = 'Evet') {
  confirmAsk(title, message, okText).then((ok) => ok && onOk());
}

export default function MedsScreen() {
  const router = useRouter();
  const meds = useStore((s) => s.medications);
  const feeding = useStore((s) => s.feedingPlan);
  const logDose = useStore((s) => s.logDose);
  const caregiver = useStore((s) => s.settings.activeCaregiver);
  const slots = useDoseSlots();
  const { supply } = useAlerts();
  const conflicts = useMemo(() => feedingConflicts(meds, feeding), [meds, feeding]);

  const record = (slot: DoseSlot, status: DoseStatus) => {
    const write = () => logDose({ medicationId: slot.medication.id, date: slot.date, scheduledTime: slot.time, status });
    if (status === 'verildi') {
      const g = guardDose(slot);
      if (!g.ok && g.reason === 'zaten_verildi') {
        confirm(
          'ÇİFT DOZ UYARISI',
          `${slot.medication.name} (${slot.time}) dozu ${g.log.by ? `${g.log.by} tarafından ` : ''}zaten verildi olarak kayıtlı. Yine de kaydetmek istiyor musunuz?`,
          write,
          'Yine de kaydet',
        );
        return;
      }
      if (!g.ok && g.reason === 'erken') {
        confirm('Erken doz', `Bu doz planlanan saatten ${g.minutesEarly} dakika önce. Ekibiniz önerdiyse devam edin.`, write, 'Devam');
        return;
      }
    }
    if (status === 'atlandi') {
      confirm('Doz atlansın mı?', slot.medication.missedDoseRule ?? 'Atlanan doz kuralı için ilaç kartına bakın; iki dozu birlikte vermeyin.', write, 'Atlandı olarak kaydet');
      return;
    }
    write();
  };

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: 'İlaçlarım',
          headerRight: () => <Button title="Devir" variant="ghost" icon="swap-horizontal" onPress={() => router.push('/ilaclar/devir')} />,
        }}
      />

      {caregiver ? <Small>Kayıtlar “{caregiver}” adına tutuluyor. Değiştirmek için: Ayarlar › Bakımverenler</Small> : null}

      {supply.map((w) => (
        <Callout key={w.medication.id + w.kind} tone={w.kind === 'recete_bitti' ? 'danger' : 'warn'}>
          {w.message}
        </Callout>
      ))}
      {conflicts.map((c) => (
        <Callout key={c.medication.id + c.medTime + c.feedingTime} tone="info" title="İlaç-beslenme aralığı">
          {`${c.medication.name} (${c.medTime}) ile ${c.feedingTime} beslenmesi arasında ${c.gapMinutes} dk var; en az ${c.requiredGap} dk olmalı.`}
        </Callout>
      ))}

      <Section title="Bugünkü dozlar">
        {slots.length === 0 ? (
          <EmptyState icon="medkit-outline" title="İlaç eklenmedi" text="Taburculuk reçetenizdeki ilaçları ekleyin." />
        ) : (
          slots.map((slot) => {
            const m = STATE_META[slot.state];
            const done = slot.state === 'verildi' || slot.state === 'atlandi';
            return (
              <View key={slot.medication.id + slot.time} style={[styles.slot, { borderLeftColor: m.color }]}>
                <Row>
                  <Text style={styles.time}>{slot.time}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{slot.medication.name}</Text>
                    <Small>
                      {slot.medication.dose} · {slot.medication.route.toUpperCase()}
                      {slot.medication.viaTube ? ' · tüpten' : ''}
                      {slot.medication.crushable === false ? ' · EZİLMEZ' : ''}
                    </Small>
                  </View>
                  <Badge label={m.label} color={m.color} bg={m.bg} />
                </Row>
                {slot.log ? (
                  <Small>
                    {new Date(slot.log.at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                    {slot.log.by ? ` · ${slot.log.by}` : ''}
                    {slot.log.status === 'kusma_sonrasi_tekrar' ? ' · kusma sonrası tekrar' : ''}
                  </Small>
                ) : null}
                {!done ? (
                  <Row>
                    <Button title="Verdim" icon="checkmark" variant="success" onPress={() => record(slot, 'verildi')} style={{ flex: 1 }} />
                    <Button title="Atla" variant="secondary" onPress={() => record(slot, 'atlandi')} />
                  </Row>
                ) : slot.state === 'verildi' ? (
                  <Button title="Kustu — tekrar verdim" variant="ghost" icon="repeat" onPress={() => record(slot, 'kusma_sonrasi_tekrar')} />
                ) : null}
              </View>
            );
          })
        )}
      </Section>

      <Section title="İlaç kartları">
        {meds.map((m) => (
          <ListItem
            key={m.id}
            icon="medical"
            iconColor={m.active ? colors.blue : colors.textMuted}
            iconBg={m.active ? colors.blueSoft : colors.bg}
            title={m.name}
            subtitle={`${m.dose} · ${m.times.join(', ')}${m.active ? '' : ' · pasif'}`}
            onPress={() => router.push(`/ilaclar/${m.id}`)}
          />
        ))}
        <Button title="İlaç ekle" icon="add" onPress={() => router.push('/ilaclar/duzenle')} />
        <ListItem icon="book" title="İlaç güvenliği rehberleri" subtitle="Tüpten verme, atlanan doz, kusma" onPress={() => router.push('/modul/ilac')} />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  slot: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 5,
    padding: spacing.md,
    gap: spacing.sm,
  },
  time: { width: 54, fontSize: 17, fontWeight: '800', color: colors.primary },
  name: { fontSize: 16, fontWeight: '700', color: colors.text },
});

