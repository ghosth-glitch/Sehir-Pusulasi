import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FAQ } from '@/content/faq';
import { colors, radius, spacing } from '@/core/theme';
import { P, Screen } from '@/core/ui';

export default function FaqScreen() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Screen>
      {FAQ.map((f, i) => (
        <Pressable key={f.q} onPress={() => setOpen(open === i ? null : i)} style={styles.item} accessibilityRole="button">
          <View style={styles.row}>
            <Text style={styles.q}>{f.q}</Text>
            <Ionicons name={open === i ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
          </View>
          {open === i ? <P>{f.a}</P> : null}
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: { backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, padding: spacing.lg, gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  q: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.text },
});
