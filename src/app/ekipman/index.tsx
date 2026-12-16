import { Ionicons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { callNumber } from '@/core/services/emergency';
import { useStore } from '@/core/store';
import { colors, radius, spacing } from '@/core/theme';
import { Button, Callout, Card, EmptyState, ListItem, P, ProgressBar, Row, Screen, Section, Small } from '@/core/ui';
import { dayKey, formatDate } from '@/domain/time';
import { DAILY_CHECKLIST } from '@/content/checklist';
import { useAlerts } from '@/features/hooks';

const NO_CHECKS: string[] = [];

export default function EquipmentScreen() {
  const router = useRouter();
  const items = useStore((s) => s.equipment);
  const todayChecks = useStore((s) => s.dailyChecks.find((d) => d.date === dayKey())?.checkedIds);
  const checks = todayChecks ?? NO_CHECKS;
  const toggleCheck = useStore((s) => s.toggleDailyCheck);
  const { equipment: alerts } = useAlerts();

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Malzeme ve Cihaz Kontrolü' }} />
      {alerts.map((a, i) => (
        <Callout key={i} tone={a.severity === 'kirmizi' ? 'danger' : 'warn'}>
          {a.message}
        </Callout>
      ))}

      <Section title={`Günlük kontrol listesi (${checks.length}/${DAILY_CHECKLIST.length})`}>
        <ProgressBar value={checks.length / DAILY_CHECKLIST.length} color={colors.green} />
        {DAILY_CHECKLIST.map((c) => {
          const on = checks.includes(c.id);
          return (
            <Pressable key={c.id} onPress={() => toggleCheck(c.id)} style={[styles.check, on && styles.checkOn]} accessibilityRole="checkbox" accessibilityState={{ checked: on }}>
              <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={on ? colors.green : colors.textMuted} />
              <Text style={styles.checkText}>{c.text}</Text>
            </Pressable>
          );
        })}
      </Section>

      <Section title="Malzeme ve cihazlar">
        {items.length === 0 ? <EmptyState icon="cube-outline" title="Malzeme eklenmedi" text="Yedek kanül, kateter, filtre, cihaz ve tüpleri ekleyin." /> : null}
        {items.map((it) => (
          <Card key={it.id} onPress={() => router.push({ pathname: '/ekipman/duzenle', params: { id: it.id } })}>
            <Row>
              <P style={{ flex: 1, fontWeight: '700' }}>{it.name}</P>
              {it.quantity !== undefined ? (
                <Text style={[styles.qty, it.minQuantity !== undefined && it.quantity <= it.minQuantity && { color: colors.red }]}>
                  {it.quantity} {it.unit ?? ''}
                </Text>
              ) : null}
            </Row>
            {it.batteryPercent !== undefined ? (
              <View style={{ gap: 4 }}>
                <Small>Batarya %{it.batteryPercent}</Small>
                <ProgressBar value={it.batteryPercent / 100} color={it.batteryPercent <= 30 ? colors.red : colors.green} />
              </View>
            ) : null}
            {it.fillPercent !== undefined ? (
              <View style={{ gap: 4 }}>
                <Small>Doluluk %{it.fillPercent}</Small>
                <ProgressBar value={it.fillPercent / 100} color={it.fillPercent <= 25 ? colors.red : colors.blue} />
              </View>
            ) : null}
            {it.nextServiceDate ? <Small>Bakım: {formatDate(it.nextServiceDate)}</Small> : null}
          </Card>
        ))}
        <Button title="Malzeme / cihaz ekle" icon="add" onPress={() => router.push('/ekipman/duzenle')} />
      </Section>

      <Section title="Teknik servis">
        {items.filter((i) => i.serviceContact).map((i) => (
          <ListItem key={i.id} icon="call" title={i.name} subtitle={i.serviceContact} onPress={() => callNumber(i.serviceContact!)} />
        ))}
        <ListItem icon="flash-off" title="Elektrik kesintisi planı" onPress={() => router.push('/rehber/elektrik-plani')} />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  check: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.md },
  checkOn: { backgroundColor: '#F0F7F3', borderColor: '#CFE8DA' },
  checkText: { flex: 1, fontSize: 15, color: colors.text },
  qty: { fontSize: 18, fontWeight: '800', color: colors.text },
});
