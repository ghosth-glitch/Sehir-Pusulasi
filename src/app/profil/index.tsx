import { Stack, useRouter } from 'expo-router';

import { ageText, callNumber } from '@/core/services/emergency';
import { useStore } from '@/core/store';
import { colors } from '@/core/theme';
import { Badge, Button, Card, EmptyState, H2, ListItem, P, Row, Screen, Section, Small } from '@/core/ui';
import { formatDate } from '@/domain/time';
import { CONTACT_ROLES, FEEDING_OPTIONS, MOBILITY_OPTIONS, RESP_OPTIONS } from '@/features/profileOptions';

function Line({ label, value }: { label: string; value?: string | number }) {
  if (value === undefined || value === '') return null;
  return (
    <Row style={{ alignItems: 'flex-start' }}>
      <Small style={{ width: 150 }}>{label}</Small>
      <P style={{ flex: 1 }}>{String(value)}</P>
    </Row>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const p = useStore((s) => s.profile);

  if (!p) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Çocuğumun bilgileri' }} />
        <EmptyState icon="person-add" title="Profil oluşturulmadı" action={<Button title="Profil oluştur" onPress={() => router.push('/profil/duzenle')} />} />
      </Screen>
    );
  }

  const b = p.baseline;
  return (
    <Screen>
      <Stack.Screen
        options={{
          title: 'Çocuğumun Bakım Planı',
          headerRight: () => <Button title="Düzenle" variant="ghost" icon="create-outline" onPress={() => router.push('/profil/duzenle')} />,
        }}
      />
      <Card>
        <H2>{p.name}</H2>
        <Small>
          {ageText(p.birthDate)}
          {p.weightKg ? ` · ${p.weightKg} kg` : ''}
          {p.dischargeDate ? ` · Taburculuk: ${formatDate(p.dischargeDate)}` : ''}
        </Small>
        <Row style={{ flexWrap: 'wrap' }}>
          {p.respiratorySupport.map((r) => (
            <Badge key={r} label={RESP_OPTIONS.find((o) => o.value === r)?.label ?? r} />
          ))}
          <Badge label={FEEDING_OPTIONS.find((o) => o.value === p.feedingRoute)?.label ?? ''} color={colors.green} bg={colors.greenSoft} />
        </Row>
        <Line label="Tanı" value={p.diagnosis} />
        <Line label="Nörolojik durum" value={p.neuroSummary} />
        <Line label="Alerjiler" value={p.allergies.length ? p.allergies.join(', ') : 'Bilinen alerji yok'} />
      </Card>

      <Section title="Solunum ve beslenme">
        <Card>
          <Line label="Kanül" value={p.trachSize} />
          <Line label="Cihaz ayarları" value={p.ventilatorSettings} />
          <Line label="Oksijen" value={p.oxygenFlowLpm ? `${p.oxygenFlowLpm} L/dk` : undefined} />
          <Line label="Tüp" value={p.tubeSize} />
          <Line label="Hareket" value={MOBILITY_OPTIONS.find((o) => o.value === p.mobility)?.label} />
          <Line label="Pozisyonlama" value={p.positioningNeeds} />
        </Card>
      </Section>

      <Section title="“Normal hali”">
        <Card>
          <Line label="Olağan SpO₂" value={b.usualSpo2 ? `%${b.usualSpo2} (kırmızı eşik %${b.redSpo2 ?? 90})` : undefined} />
          <Line label="Solunum sayısı" value={b.usualRespRate ? `${b.usualRespRate}/dk` : undefined} />
          <Line label="Nabız" value={b.usualHeartRate ? `${b.usualHeartRate}/dk` : undefined} />
          <Line label="Aspirasyon" value={b.usualSuctionPerDay ? `günde ~${b.usualSuctionPerDay}` : undefined} />
          <Line label="Sekresyon" value={b.usualSecretion} />
          <Line label="Uyku" value={b.sleepPattern} />
          <Line label="Beslenme toleransı" value={b.dailyFeedingToleranceMl ? `${b.dailyFeedingToleranceMl} ml/gün` : undefined} />
          <Line label="Tipik davranış" value={b.typicalBehaviour} />
        </Card>
      </Section>

      {p.seizurePlan.hasSeizureHistory && (
        <Section title="Nöbet acil planı">
          <Card tone={{ bg: colors.yellowSoft, fg: colors.yellow }}>
            <Line label="Görünüm" value={p.seizurePlan.description} />
            <Line label="Kurtarma ilacı" value={p.seizurePlan.rescueMedication} />
            <Line label="İlaç zamanı" value={p.seizurePlan.rescueAfterMinutes ? `${p.seizurePlan.rescueAfterMinutes}. dakika` : undefined} />
            <Line label="112" value={p.seizurePlan.callEmergencyAfterMinutes ? `${p.seizurePlan.callEmergencyAfterMinutes}. dakika` : undefined} />
          </Card>
        </Section>
      )}

      <Section title="İletişim">
        {p.contacts.length === 0 ? <Small>İletişim kişisi eklenmedi.</Small> : null}
        {p.contacts.map((c) => (
          <ListItem
            key={c.id}
            icon="call"
            title={c.name}
            subtitle={`${CONTACT_ROLES.find((r) => r.value === c.role)?.label} · ${c.phone}`}
            onPress={() => callNumber(c.phone)}
          />
        ))}
      </Section>
    </Screen>
  );
}
