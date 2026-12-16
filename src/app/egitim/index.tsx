import { Stack, useRouter } from 'expo-router';

import { GUIDES } from '@/content/guides';
import { QUIZZES, SCENARIOS, VIDEOS } from '@/content/education';
import { useStore } from '@/core/store';
import { colors } from '@/core/theme';
import { Badge, Card, ListItem, P, ProgressBar, Row, Screen, Section, Small, Stat } from '@/core/ui';

export default function Academy() {
  const router = useRouter();
  const watched = useStore((s) => s.watched);
  const attempts = useStore((s) => s.quizAttempts);
  const best = (id: string) => {
    const a = attempts.filter((x) => x.quizId === id);
    return a.length ? Math.max(...a.map((x) => x.score / x.total)) : undefined;
  };
  const watchedCount = VIDEOS.filter((v) => watched.some((w) => w.id === v.id)).length;
  const passed = QUIZZES.filter((q) => (best(q.id) ?? 0) >= 0.8).length;

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Eğitim Akademisi' }} />
      <Card>
        <Row>
          <Stat label="Video" value={`${watchedCount}/${VIDEOS.length}`} />
          <Stat label="Sınav (≥%80)" value={`${passed}/${QUIZZES.length}`} />
          <Stat label="Senaryo" value={SCENARIOS.length} />
        </Row>
        <ProgressBar value={(watchedCount + passed) / (VIDEOS.length + QUIZZES.length)} />
        <Small>“Önce izle, sonra uygula”: her beceride önce videoyu izleyin, sonra rehberdeki beceri listesiyle uygulayın.</Small>
      </Card>

      <Section title="Videolar">
        {VIDEOS.map((v) => {
          const w = watched.find((x) => x.id === v.id);
          return (
            <ListItem
              key={v.id}
              icon={w ? 'checkmark-circle' : 'play-circle'}
              iconColor={w ? colors.green : colors.primary}
              iconBg={w ? colors.greenSoft : colors.primarySoft}
              title={v.title}
              subtitle={`${v.minutes} dk · ${v.phase === 'taburculuk_oncesi' ? 'Taburculuk öncesi' : v.phase === 'taburculuk_sonrasi' ? 'Taburculuk sonrası' : 'Öncesi ve sonrası'}`}
              onPress={() => router.push(`/egitim/video/${v.id}`)}
            />
          );
        })}
      </Section>

      <Section title="1 sayfalık hızlı rehberler ve beceri listeleri">
        {GUIDES.filter((g) => g.skillChecklist).map((g) => (
          <ListItem key={g.id} icon="checkbox" title={g.title} subtitle="Beceri kontrol listesi" onPress={() => router.push(`/rehber/${g.id}`)} />
        ))}
      </Section>

      <Section title="Mini sınavlar">
        {QUIZZES.map((q) => {
          const b = best(q.id);
          return (
            <ListItem
              key={q.id}
              icon="school"
              title={q.title}
              subtitle={`${q.questions.length} soru`}
              right={b !== undefined ? <Badge label={`%${Math.round(b * 100)}`} color={b >= 0.8 ? colors.green : colors.yellow} bg={b >= 0.8 ? colors.greenSoft : colors.yellowSoft} /> : undefined}
              onPress={() => router.push(`/egitim/sinav/${q.id}`)}
            />
          );
        })}
      </Section>

      <Section title="Simülasyon senaryoları">
        {SCENARIOS.map((s) => (
          <ListItem key={s.id} icon="game-controller" iconColor={colors.purple} iconBg={colors.purpleSoft} title={s.title} onPress={() => router.push(`/egitim/senaryo/${s.id}`)} />
        ))}
        <P muted>Senaryolar gerçek bir durumda nasıl karar vereceğinizi pratik etmenizi sağlar.</P>
      </Section>
    </Screen>
  );
}
