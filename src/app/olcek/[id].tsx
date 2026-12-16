import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

import { getScale } from '@/content/scales';
import { useStore } from '@/core/store';
import { colors } from '@/core/theme';
import { Button, Callout, Card, ChipGroup, EmptyState, H2, H3, P, ProgressBar, Screen, Small } from '@/core/ui';
import { interpret, scaleRange, scoreScale } from '@/domain/scales';

export default function ScaleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const def = getScale(id);
  const add = useStore((s) => s.addScaleResponse);
  const [answers, setAnswers] = useState<(number | undefined)[]>(() => (def ? def.items.map(() => undefined) : []));
  const [result, setResult] = useState<number | null>(null);

  if (!def) return <Screen><EmptyState icon="help" title="Ölçek bulunamadı" /></Screen>;
  const answered = answers.filter((a) => a !== undefined).length;

  if (result !== null) {
    const band = interpret(def, result);
    const range = scaleRange(def);
    return (
      <Screen>
        <Stack.Screen options={{ title: def.title }} />
        <Card>
          <H2>{band?.label ?? 'Sonuç'}</H2>
          <P>
            Puan: {result} ({range.min}–{range.max})
          </P>
          <ProgressBar value={(result - range.min) / (range.max - range.min)} color={band?.tone === 'dikkat' ? colors.red : band?.tone === 'orta' ? colors.yellow : colors.green} />
          {band?.advice ? <P>{band.advice}</P> : null}
        </Card>
        <Small>Yanıtlarınız raporlara eklenir ve zaman içindeki değişimi izlemek için kullanılır.</Small>
        <Button title="Tamam" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <Button
          title={`Kaydet (${answered}/${def.items.length})`}
          disabled={answered < def.items.length}
          onPress={() => {
            const a = answers as number[];
            const score = scoreScale(def, a);
            add({ scaleId: def.id, answers: a, score });
            setResult(score);
          }}
        />
      }
    >
      <Stack.Screen options={{ title: def.title }} />
      <P muted>{def.description}</P>
      {def.draft ? <Callout tone="warn">Taslak ölçek maddeleri — araştırmada geçerli-güvenilir ölçek ile değiştirilecektir.</Callout> : null}
      {def.items.map((item, i) => (
        <Card key={i}>
          <H3>
            {i + 1}. {item.text}
          </H3>
          <ChipGroup
            options={def.options.map((o) => ({ value: String(o.value), label: o.label }))}
            value={answers[i] === undefined ? undefined : String(answers[i])}
            onChange={(v) => setAnswers(answers.map((x, j) => (j === i ? Number(v) : x)))}
          />
        </Card>
      ))}
    </Screen>
  );
}
