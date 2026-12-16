import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { SCENARIOS } from '@/content/education';
import { colors, radius, spacing } from '@/core/theme';
import { Button, Callout, Card, EmptyState, H2, P, Screen, Small } from '@/core/ui';

export default function ScenarioScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = SCENARIOS.find((x) => x.id === id);
  const [picked, setPicked] = useState<number | null>(null);
  if (!s) return <Screen><EmptyState icon="help" title="Senaryo bulunamadı" /></Screen>;
  const choice = picked !== null ? s.choices[picked] : null;

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Simülasyon' }} />
      <H2>{s.title}</H2>
      <Card tone={{ bg: colors.purpleSoft }}>
        <P>{s.situation}</P>
      </Card>
      <Small>Ne yaparsınız?</Small>
      {s.choices.map((c, i) => (
        <Pressable
          key={i}
          disabled={picked !== null}
          onPress={() => setPicked(i)}
          style={[styles.opt, picked !== null && c.correct && styles.correct, picked === i && !c.correct && styles.wrong]}
        >
          <Text style={styles.text}>{c.text}</Text>
        </Pressable>
      ))}
      {choice ? (
        <>
          <Callout tone={choice.correct ? 'success' : 'danger'} title={choice.correct ? 'Doğru karar' : 'Tekrar düşünün'}>
            {choice.feedback}
          </Callout>
          <Button title="Yeniden dene" variant="secondary" onPress={() => setPicked(null)} />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  opt: { backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md, padding: spacing.lg },
  text: { fontSize: 16, color: colors.text },
  correct: { borderColor: colors.green, backgroundColor: colors.greenSoft },
  wrong: { borderColor: colors.red, backgroundColor: colors.redSoft },
});
