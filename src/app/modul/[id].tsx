import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo } from 'react';

import { guidesByModule } from '@/content/guides';
import type { ModuleId } from '@/content/types';
import { useStore } from '@/core/store';
import { Badge, Callout, EmptyState, ListItem, Screen, Section } from '@/core/ui';
import { isRelevant, relevanceTags } from '@/features/relevance';

const TITLES: Record<ModuleId, string> = {
  solunum: 'Trakeostomi ve Solunum',
  beslenme: 'Beslenme',
  ilac: 'İlaç Güvenliği',
  cihaz: 'Solunum Cihazları',
  genel: 'Genel',
  psikososyal: 'Kendinize iyi bakın',
};

export default function ModuleScreen() {
  const { id } = useLocalSearchParams<{ id: ModuleId }>();
  const router = useRouter();
  const profile = useStore((s) => s.profile);
  const tags = relevanceTags(profile);
  const guides = useMemo(() => guidesByModule(id), [id]);
  const mine = guides.filter((g) => isRelevant(g.relevantFor, tags));
  const others = guides.filter((g) => !isRelevant(g.relevantFor, tags));

  return (
    <Screen>
      <Stack.Screen options={{ title: TITLES[id] ?? 'Modül' }} />
      {guides.length === 0 ? <EmptyState icon="book-outline" title="Bu modülde içerik yok" /> : null}
      {id === 'solunum' || id === 'cihaz' ? (
        <Callout tone="danger" title="Acil bir durum mu var?">
          Kanül çıkması, tıkanma veya morarma varsa Acil sekmesini açın ya da 112’yi arayın.
        </Callout>
      ) : null}
      {mine.length > 0 && (
        <Section title={profile ? 'Çocuğunuz için' : 'Rehberler'}>
          {mine.map((g) => (
            <ListItem key={g.id} icon={g.icon} title={g.title} subtitle={g.summary} onPress={() => router.push(`/rehber/${g.id}`)} right={g.skillChecklist ? <Badge label="Beceri" /> : undefined} />
          ))}
        </Section>
      )}
      {others.length > 0 && (
        <Section title="Diğer rehberler">
          {others.map((g) => (
            <ListItem key={g.id} icon={g.icon} title={g.title} subtitle={g.summary} onPress={() => router.push(`/rehber/${g.id}`)} />
          ))}
        </Section>
      )}
    </Screen>
  );
}
