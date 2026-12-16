import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';

import { useStore } from '@/core/store';
import { colors } from '@/core/theme';
import { Badge, Button, Callout, Card, EmptyState, H2, H3, P, Row, Screen, Section, Small } from '@/core/ui';
import { formatDate, formatDateTime } from '@/domain/time';

function Block({ title, text, tone }: { title: string; text?: string; tone?: 'warn' | 'danger' }) {
  if (!text) return null;
  if (tone) return <Callout tone={tone} title={title}>{text}</Callout>;
  return (
    <Card>
      <H3>{title}</H3>
      <P>{text}</P>
    </Card>
  );
}

export default function MedDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const m = useStore((s) => s.medications.find((x) => x.id === id));
  const allLogs = useStore((s) => s.doseLogs);
  const logs = useMemo(() => allLogs.filter((l) => l.medicationId === id).slice(-10).reverse(), [allLogs, id]);

  if (!m) return <Screen><EmptyState icon="help" title="İlaç bulunamadı" /></Screen>;

  return (
    <Screen>
      <Stack.Screen
        options={{
          title: 'İlaç kartı',
          headerRight: () => <Button title="Düzenle" variant="ghost" onPress={() => router.push({ pathname: '/ilaclar/duzenle', params: { id: m.id } })} />,
        }}
      />
      <Card>
        <H2>{m.name}</H2>
        <P>
          {m.dose} · {m.route.toUpperCase()} · {m.times.join(', ')}
        </P>
        <Row style={{ flexWrap: 'wrap' }}>
          {m.crushable === true && <Badge label="Ezilebilir" color={colors.green} bg={colors.greenSoft} />}
          {m.crushable === false && <Badge label="EZİLMEZ" color={colors.red} bg={colors.redSoft} />}
          {m.viaTube === true && <Badge label="Tüpten verilir" />}
          {m.viaTube === false && <Badge label="Tüpten VERİLMEZ" color={colors.red} bg={colors.redSoft} />}
          {m.feedingGapMinutes ? <Badge label={`Beslenmeyle ${m.feedingGapMinutes} dk ara`} color={colors.yellow} bg={colors.yellowSoft} /> : null}
          {!m.active && <Badge label="Pasif" color={colors.textMuted} bg={colors.bg} />}
        </Row>
        {m.prescriptionEndDate ? <Small>Reçete bitişi: {formatDate(m.prescriptionEndDate)}</Small> : null}
        {m.stockDoses !== undefined ? <Small>Kalan: {m.stockDoses} doz</Small> : null}
      </Card>

      <Block title="Bu ilacı neden kullanıyor?" text={m.reason} />
      <Block title="Atlanan dozda ne yapılır?" text={m.missedDoseRule} />
      <Block title="Kusma olursa tekrar verilir mi?" text={m.vomitRule} />
      <Block title="Yan etkiler" text={m.sideEffects} />
      <Block title="Kırmızı bayraklar" text={m.redFlags} tone="danger" />

      <Section title="Son uygulamalar">
        {logs.length === 0 ? <Small>Kayıt yok.</Small> : null}
        {logs.map((l) => (
          <Card key={l.id}>
            <Row>
              <P style={{ flex: 1 }}>
                {l.scheduledTime} dozu — {l.status === 'verildi' ? 'verildi' : l.status === 'atlandi' ? 'atlandı' : l.status === 'kusma_sonrasi_tekrar' ? 'kusma sonrası tekrar' : 'ertelendi'}
              </P>
              {(l.deviationMinutes ?? 0) > 60 && l.status === 'verildi' ? <Badge label={`${l.deviationMinutes} dk geç`} color={colors.red} bg={colors.redSoft} /> : null}
            </Row>
            <Small>
              {formatDateTime(l.at)}
              {l.by ? ` · ${l.by}` : ''}
            </Small>
          </Card>
        ))}
      </Section>
    </Screen>
  );
}
