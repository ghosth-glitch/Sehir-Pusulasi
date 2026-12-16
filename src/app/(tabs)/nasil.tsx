import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { HOWTOS } from '@/content/howto';
import { useStore } from '@/core/store';
import { colors, radius, spacing } from '@/core/theme';
import { P, Screen } from '@/core/ui';
import { Gif } from '@/features/Gif';
import { isRelevant, relevanceTags } from '@/features/relevance';

/** Hareketli görsellerle kısa bakım anlatımları */
export default function NasilScreen() {
  const router = useRouter();
  const profile = useStore((s) => s.profile);
  // Profil varsa yalnız çocuğa uyanlar gösterilir (sade liste)
  const list = useMemo(() => {
    const tags = relevanceTags(profile);
    return profile ? HOWTOS.filter((h) => isRelevant(h.relevantFor, tags)) : HOWTOS;
  }, [profile]);

  return (
    <Screen>
      <P muted>Bir karta dokunun; hareketli görsel ve kısa adımlar açılır.</P>
      <View style={styles.grid}>
        {list.map((h) => (
          <Pressable
            key={h.id}
            onPress={() => router.push(`/nasil/${h.id}`)}
            style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
            accessibilityRole="button"
            accessibilityLabel={h.title}
          >
            <Gif id={h.gif} style={{ borderRadius: radius.md }} />
            <Text style={styles.title} numberOfLines={2}>
              {h.title}
            </Text>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'space-between' },
  card: {
    width: '47.5%',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 8,
    gap: 8,
  },
  title: { fontSize: 16, fontWeight: '800', color: colors.text, paddingHorizontal: 4, paddingBottom: 4, minHeight: 42 },
});
