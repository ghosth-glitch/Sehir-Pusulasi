import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { localAssistant, type AssistantAnswer } from '@/core/services/assistant';
import { colors, radius, spacing } from '@/core/theme';
import { Callout, Card, ListItem, P, Screen, Small } from '@/core/ui';
import { Call112Button } from '@/features/EmergencyButton';

const SUGGESTIONS = ['Sekresyon yeşil ve koyu', 'PEG butonu çıktı', 'Ventilatör yüksek basınç alarmı', 'Dozu atladım', 'Tüp tıkandı'];

type Turn = { q: string; a: AssistantAnswer };

export default function AssistantScreen() {
  const router = useRouter();
  const [q, setQ] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);

  const ask = async (question: string) => {
    if (!question.trim()) return;
    const a = await localAssistant.ask(question);
    setTurns((t) => [{ q: question, a }, ...t]);
    setQ('');
  };

  return (
    <Screen>
      <Callout tone="info" title="Bakım Asistanı">
        Sorunuzu yazın; asistan yalnızca sağlık ekibinin onayladığı rehberlerden ilgili bölümleri bulur. Tanı koymaz, tedavi önermez.
      </Callout>
      <View style={styles.composer}>
        <TextInput
          value={q}
          onChangeText={setQ}
          onSubmitEditing={() => ask(q)}
          placeholder="Örn. aspirasyon ne zaman yapılır?"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          returnKeyType="search"
        />
        <Pressable onPress={() => ask(q)} style={styles.send} accessibilityLabel="Sor">
          <Ionicons name="arrow-up" size={20} color={colors.white} />
        </Pressable>
      </View>
      {turns.length === 0 ? (
        <View style={styles.wrap}>
          {SUGGESTIONS.map((s) => (
            <Pressable key={s} onPress={() => ask(s)} style={styles.sugg}>
              <Text style={styles.suggText}>{s}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      {turns.map((t, i) => (
        <View key={i} style={{ gap: spacing.sm }}>
          <View style={styles.qBubble}>
            <Text style={{ color: colors.white, fontSize: 15 }}>{t.q}</Text>
          </View>
          {t.a.urgent ? <Call112Button compact /> : null}
          <Card tone={t.a.urgent ? { bg: colors.redSoft, fg: colors.red } : undefined}>
            <P style={t.a.urgent ? { color: colors.red, fontWeight: '700' } : undefined}>{t.a.intro}</P>
          </Card>
          {t.a.sources.map((s) => (
            <ListItem
              key={s.kind + s.id}
              icon={s.kind === 'acil' ? 'alert-circle' : s.kind === 'sss' ? 'help-circle' : 'book'}
              iconColor={s.kind === 'acil' ? colors.red : colors.primary}
              iconBg={s.kind === 'acil' ? colors.redSoft : colors.primarySoft}
              title={s.title}
              subtitle={s.snippet}
              onPress={() => router.push(s.route as never)}
            />
          ))}
        </View>
      ))}
      <Small>Yanıt bulamadığınız sorular için Tele-izlem üzerinden ekibinize yazın.</Small>
    </Screen>
  );
}

const styles = StyleSheet.create({
  composer: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.pill, paddingLeft: spacing.lg, padding: 4 },
  input: { flex: 1, fontSize: 15, color: colors.text, paddingVertical: 10 },
  send: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sugg: { backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 8 },
  suggText: { color: colors.primary, fontWeight: '600' },
  qBubble: { alignSelf: 'flex-end', backgroundColor: colors.primary, borderRadius: radius.lg, padding: spacing.md, maxWidth: '85%' },
});
