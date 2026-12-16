import { Stack, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';

import { guidesByModule } from '@/content/guides';
import { notify } from '@/core/dialog';
import { useStore } from '@/core/store';
import { colors } from '@/core/theme';
import { Button, Card, ChipGroup, Field, H3, ListItem, P, ProgressBar, Row, Screen, Section, Small, Stat } from '@/core/ui';
import { dayKey, formatDateTime } from '@/domain/time';
import type { FeedingLog } from '@/domain/types';
import { isRelevant, relevanceTags } from '@/features/relevance';

const TOL: { value: FeedingLog['tolerated']; label: string }[] = [
  { value: 'iyi', label: 'İyi' },
  { value: 'kismi', label: 'Kısmi' },
  { value: 'kotu', label: 'Kötü' },
];
const SYMPTOMS: { value: FeedingLog['symptoms'][number]; label: string }[] = [
  { value: 'kusma', label: 'Kusma' },
  { value: 'oksurme', label: 'Öksürük' },
  { value: 'distansiyon', label: 'Karın şişliği' },
  { value: 'reflu', label: 'Reflü' },
  { value: 'ishal', label: 'İshal' },
  { value: 'kabizlik', label: 'Kabızlık' },
  { value: 'tikanma', label: 'Tüp tıkanması' },
];

export default function FeedingScreen() {
  const router = useRouter();
  const profile = useStore((s) => s.profile);
  const plan = useStore((s) => s.feedingPlan);
  const logs = useStore((s) => s.feedingLogs);
  const addLog = useStore((s) => s.addFeedingLog);
  const [amount, setAmount] = useState('');
  const [tol, setTol] = useState<FeedingLog['tolerated']>('iyi');
  const [symptoms, setSymptoms] = useState<FeedingLog['symptoms']>([]);
  const [note, setNote] = useState('');

  const today = dayKey();
  const todayLogs = logs.filter((l) => dayKey(new Date(l.at)) === today);
  const total = todayLogs.reduce((a, l) => a + l.amountMl, 0);
  const planned = plan.reduce((a, p) => a + p.amountMl, 0);
  const target = profile?.baseline.dailyFeedingToleranceMl ?? planned;
  const tags = relevanceTags(profile);
  const guides = useMemo(() => guidesByModule('beslenme').sort((a, b) => Number(isRelevant(b.relevantFor, tags)) - Number(isRelevant(a.relevantFor, tags))), [tags]);

  const save = () => {
    const ml = parseFloat(amount.replace(',', '.'));
    if (Number.isNaN(ml) || ml <= 0) return notify('Miktar girin', 'Verilen miktarı ml olarak girin.');
    addLog({ amountMl: ml, tolerated: tol, symptoms, note: note || undefined });
    setAmount('');
    setSymptoms([]);
    setNote('');
    setTol('iyi');
    if (tol === 'kotu' || symptoms.includes('kusma') || symptoms.includes('oksurme')) {
      notify('Dikkat', 'Beslenmeyi tolere edemedi. Bulgular sürerse Erken Uyarı değerlendirmesi yapın ve ekibinize bildirin.');
    }
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Beslenme' }} />
      <Card>
        <Row>
          <Stat label="Bugün verilen" value={`${total} ml`} />
          <Stat label="Hedef" value={target ? `${target} ml` : '—'} />
          <Stat label="Öğün" value={`${todayLogs.length}/${plan.length}`} />
        </Row>
        <ProgressBar value={target ? total / target : 0} color={colors.green} />
      </Card>

      <Section title="Beslenme planı" action={<Button title="Düzenle" variant="ghost" onPress={() => router.push('/beslenme/plan')} />}>
        <Card>
          {plan.length === 0 ? <Small>Plan girilmedi.</Small> : null}
          {plan.map((p) => (
            <P key={p.id}>
              <P style={{ fontWeight: '800', color: colors.primary }}>{p.time}</P> · {p.amountMl} ml ·{' '}
              {p.method === 'pompa' ? `pompa ${p.rateMlH ?? '-'} ml/sa` : p.method === 'bolus' ? 'bolus' : 'ağızdan'}
              {p.flushMl ? ` · flush ${p.flushMl} ml` : ''}
            </P>
          ))}
        </Card>
      </Section>

      <Section title="Beslenme toleransı kaydı">
        <Card>
          <Field label="Verilen miktar (ml)" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" />
          <Small>Tolerans</Small>
          <ChipGroup options={TOL} value={tol} onChange={(v) => setTol(v as FeedingLog['tolerated'])} />
          <Small>Belirtiler</Small>
          <ChipGroup multi options={SYMPTOMS} value={symptoms} onChange={(v) => setSymptoms(v as FeedingLog['symptoms'])} />
          <Field label="Not" value={note} onChangeText={setNote} />
          <Button title="Kaydet" icon="save-outline" onPress={save} />
        </Card>
        {[...logs].reverse().slice(0, 8).map((l) => (
          <Card key={l.id}>
            <H3>
              {l.amountMl} ml · {TOL.find((t) => t.value === l.tolerated)?.label}
            </H3>
            <Small>
              {formatDateTime(l.at)}
              {l.symptoms.length ? ` · ${l.symptoms.map((s) => SYMPTOMS.find((x) => x.value === s)?.label).join(', ')}` : ''}
            </Small>
          </Card>
        ))}
      </Section>

      <Section title="Rehberler">
        {guides.map((g) => (
          <ListItem key={g.id} icon={g.icon} title={g.title} subtitle={g.summary} onPress={() => router.push(`/rehber/${g.id}`)} iconColor={colors.green} iconBg={colors.greenSoft} />
        ))}
      </Section>
    </Screen>
  );
}
