import { Stack, useRouter } from 'expo-router';
import { useMemo } from 'react';

import { guidesByModule } from '@/content/guides';
import { SCALES } from '@/content/scales';
import { SUPPORT_RESOURCES, encouragementFor } from '@/content/support';
import { callNumber } from '@/core/services/emergency';
import { useStore } from '@/core/store';
import { colors } from '@/core/theme';
import { Badge, Card, H2, ListItem, P, Row, Screen, Section, Small, Stat } from '@/core/ui';
import { interpret } from '@/domain/scales';
import { dayKey } from '@/domain/time';
import { useNow } from '@/features/hooks';

export default function SupportScreen() {
  const router = useRouter();
  const responses = useStore((s) => s.scaleResponses);
  const tasksDone = useStore((s) => s.tasksDone);
  const doseLogs = useStore((s) => s.doseLogs);
  const caregivers = useStore((s) => s.settings.caregivers);
  const handovers = useStore((s) => s.handovers);
  const now = useNow();

  // Kısa başarı geri bildirimleri: son 7 günün emeği
  const stats = useMemo(() => {
    const since = now.getTime() - 7 * 86400000;
    return {
      tasks: tasksDone.filter((t) => new Date(t.at).getTime() >= since).length,
      doses: doseLogs.filter((d) => d.status === 'verildi' && new Date(d.at).getTime() >= since).length,
      days: new Set(tasksDone.map((t) => t.key.split('|')[0])).size,
    };
  }, [tasksDone, doseLogs, now]);

  // Bakımveren başına bugünkü görev dağılımı
  const share = useMemo(() => {
    const today = dayKey();
    const map = new Map<string, number>();
    tasksDone.filter((t) => t.key.startsWith(today)).forEach((t) => map.set(t.by ?? 'Belirtilmemiş', (map.get(t.by ?? 'Belirtilmemiş') ?? 0) + 1));
    return Array.from(map.entries());
  }, [tasksDone]);

  const burden = [...responses].reverse().find((r) => r.scaleId === 'bakim-yuku');
  const burdenScale = SCALES.find((s) => s.id === 'bakim-yuku')!;
  const band = burden ? interpret(burdenScale, burden.score) : undefined;

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Kendinize iyi bakın' }} />
      <Card tone={{ bg: colors.purpleSoft }}>
        <H2 style={{ color: colors.purple }}>Yalnız değilsiniz 💜</H2>
        <P>
          Teknolojiye bağımlı bir çocuğun bakımını üstlenmek büyük bir emek. Yorulmanız, kaygılanmanız, bazen öfkelenmeniz çok doğal.
          Bu bölüm sizin için.
        </P>
      </Card>

      <Section title="Bu hafta">
        <Card>
          <Row>
            <Stat label="Tamamlanan bakım" value={stats.tasks} tone={colors.green} />
            <Stat label="Verilen ilaç" value={stats.doses} tone={colors.blue} />
            <Stat label="Kayıtlı gün" value={stats.days} tone={colors.purple} />
          </Row>
          <P style={{ textAlign: 'center', fontWeight: '600', color: colors.purple }}>{encouragementFor()}</P>
        </Card>
      </Section>

      <Section title="Bakım yükü taraması">
        {band ? (
          <Card>
            <Row>
              <P style={{ flex: 1, fontWeight: '700' }}>{band.label}</P>
              <Badge label={`${burden!.score} puan`} color={band.tone === 'dikkat' ? colors.red : band.tone === 'orta' ? colors.yellow : colors.green} bg={band.tone === 'dikkat' ? colors.redSoft : band.tone === 'orta' ? colors.yellowSoft : colors.greenSoft} />
            </Row>
            {band.advice ? <P>{band.advice}</P> : null}
          </Card>
        ) : null}
        <ListItem icon="clipboard" title={burden ? 'Taramayı yenile' : 'Taramayı başlat'} subtitle="2 dakika · 7 soru" onPress={() => router.push('/olcek/bakim-yuku')} />
        <ListItem icon="ribbon" title="Bakım öz-yeterliliği" subtitle="Kendinize ne kadar güveniyorsunuz?" onPress={() => router.push('/olcek/oz-yeterlilik')} />
      </Section>

      <Section title="Kaygı ve tükenmişlik">
        {guidesByModule('psikososyal').map((g) => (
          <ListItem key={g.id} icon={g.icon} title={g.title} subtitle={g.summary} onPress={() => router.push(`/rehber/${g.id}`)} iconColor={colors.purple} iconBg={colors.purpleSoft} />
        ))}
      </Section>

      <Section title="Bakımveren görev paylaşımı">
        <Card>
          {caregivers.length < 2 ? (
            <P>Bakımı paylaştığınız kişileri Ayarlar › Bakımverenler’den ekleyin. Gece izlemi ve ilaç devri kişiler arasında takip edilir.</P>
          ) : (
            <>
              <P>Bakımverenler: {caregivers.join(', ')}</P>
              {share.length ? <Small>Bugün: {share.map(([k, v]) => `${k} ${v} görev`).join(' · ')}</Small> : <Small>Bugün henüz görev işaretlenmedi.</Small>}
              <Small>Son devir: {handovers[0] ? `${handovers[0].from} → ${handovers[0].to}` : '—'}</Small>
            </>
          )}
        </Card>
        <ListItem icon="swap-horizontal" title="Vardiya devri yap" onPress={() => router.push('/ilaclar/devir')} />
      </Section>

      <Section title="Destek kaynakları">
        {SUPPORT_RESOURCES.map((r) => (
          <ListItem key={r.title} icon="people" title={r.title} subtitle={r.text} onPress={r.phone ? () => callNumber(r.phone!) : undefined} chevron={!!r.phone} />
        ))}
      </Section>
    </Screen>
  );
}
