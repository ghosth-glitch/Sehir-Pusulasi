import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { getQuiz } from '@/content/education';
import { useStore } from '@/core/store';
import { colors, radius, spacing } from '@/core/theme';
import { Button, Callout, Card, ChipGroup, EmptyState, H2, H3, P, ProgressBar, Screen, Small } from '@/core/ui';
import type { QuizAttempt } from '@/domain/types';

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const quiz = getQuiz(id);
  const addAttempt = useStore((s) => s.addQuizAttempt);
  const discharged = useStore((s) => !!s.profile?.dischargeDate && new Date(s.profile.dischargeDate) <= new Date());
  const [phase, setPhase] = useState<QuizAttempt['phase']>(discharged ? 'taburculuk_sonrasi' : 'taburculuk_oncesi');
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  if (!quiz) return <Screen><EmptyState icon="help" title="Sınav bulunamadı" /></Screen>;
  const q = quiz.questions[i];

  const next = () => {
    const correct = picked === q.answer;
    const newScore = score + (correct ? 1 : 0);
    if (i + 1 >= quiz.questions.length) {
      setScore(newScore);
      addAttempt({ quizId: quiz.id, score: newScore, total: quiz.questions.length, phase });
      setFinished(true);
    } else {
      setScore(newScore);
      setI(i + 1);
      setPicked(null);
    }
  };

  if (finished) {
    const ratio = score / quiz.questions.length;
    return (
      <Screen>
        <Stack.Screen options={{ title: quiz.title }} />
        <Card>
          <H2>
            {score}/{quiz.questions.length} doğru
          </H2>
          <ProgressBar value={ratio} color={ratio >= 0.8 ? colors.green : colors.yellow} />
          <P>{ratio >= 0.8 ? 'Tebrikler! Bilgi düzeyiniz çok iyi.' : 'İlgili rehberleri tekrar gözden geçirip yeniden deneyin.'}</P>
        </Card>
        <Button title="Tekrar dene" icon="refresh" onPress={() => { setI(0); setScore(0); setPicked(null); setFinished(false); }} />
        <Button title="Akademiye dön" variant="secondary" onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack.Screen options={{ title: quiz.title }} />
      {i === 0 && picked === null ? (
        <>
          <Small>Bu sınav hangi dönemde yapılıyor? (araştırma kaydı için)</Small>
          <ChipGroup
            options={[
              { value: 'taburculuk_oncesi', label: 'Taburculuk öncesi' },
              { value: 'taburculuk_sonrasi', label: 'Taburculuk sonrası' },
              { value: 'serbest', label: 'Pratik' },
            ]}
            value={phase}
            onChange={(v) => setPhase(v as QuizAttempt['phase'])}
          />
        </>
      ) : null}
      <Small>
        Soru {i + 1}/{quiz.questions.length}
      </Small>
      <ProgressBar value={i / quiz.questions.length} />
      <Card>
        <H3>{q.q}</H3>
      </Card>
      {q.options.map((o, idx) => {
        const show = picked !== null;
        const isCorrect = idx === q.answer;
        const isPicked = idx === picked;
        return (
          <Pressable
            key={idx}
            disabled={show}
            onPress={() => setPicked(idx)}
            style={[styles.opt, show && isCorrect && styles.correct, show && isPicked && !isCorrect && styles.wrong]}
          >
            <Text style={styles.optText}>{o}</Text>
            {show && isCorrect ? <Ionicons name="checkmark-circle" size={22} color={colors.green} /> : null}
            {show && isPicked && !isCorrect ? <Ionicons name="close-circle" size={22} color={colors.red} /> : null}
          </Pressable>
        );
      })}
      {picked !== null ? (
        <>
          <Callout tone={picked === q.answer ? 'success' : 'warn'}>{q.explain}</Callout>
          <Button title={i + 1 >= quiz.questions.length ? 'Bitir' : 'Sonraki soru'} icon="arrow-forward" onPress={next} />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  opt: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md, padding: spacing.lg },
  optText: { flex: 1, fontSize: 16, color: colors.text },
  correct: { borderColor: colors.green, backgroundColor: colors.greenSoft },
  wrong: { borderColor: colors.red, backgroundColor: colors.redSoft },
});
