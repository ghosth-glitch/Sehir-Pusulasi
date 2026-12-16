import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { notify } from '@/core/dialog';
import { useStore } from '@/core/store';
import { colors, radius, spacing } from '@/core/theme';
import { Button, Card, ChipGroup, EmptyState, Field, P, ProgressBar, Row, Screen, Section, Small, Stepper } from '@/core/ui';
import { CATEGORY_META } from '@/features/categories';
import { isValidTime, minutesOfDay, nowTime } from '@/domain/time';
import type { CareTaskCategory } from '@/domain/types';
import { useTodayTasks } from '@/features/hooks';


export default function PlanScreen() {
  const router = useRouter();
  const { items, doneCount } = useTodayTasks();
  const toggleTask = useStore((s) => s.toggleTask);
  const custom = useStore((s) => s.customTasks);
  const upsertCustomTask = useStore((s) => s.upsertCustomTask);
  const removeCustomTask = useStore((s) => s.removeCustomTask);
  const care = useStore((s) => s.settings.care);
  const updateSettings = useStore((s) => s.updateSettings);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');
  const [cat, setCat] = useState<CareTaskCategory>('diger');
  const now = minutesOfDay(nowTime());

  const save = () => {
    if (!title.trim() || !isValidTime(time)) {
      notify('Eksik bilgi', 'Görev adı ve SS:DD biçiminde saat girin.');
      return;
    }
    upsertCustomTask({ title: title.trim(), time, category: cat });
    setTitle('');
    setTime('');
    setAdding(false);
  };

  return (
    <Screen>
      <Card>
        <Row>
          <P style={{ flex: 1, fontWeight: '700' }}>Bugün {doneCount}/{items.length} tamamlandı</P>
          <Small>Görevlere dokunarak işaretleyin</Small>
        </Row>
        <ProgressBar value={items.length ? doneCount / items.length : 0} color={colors.green} />
      </Card>

      {items.length === 0 ? (
        <EmptyState
          icon="calendar-outline"
          title="Henüz plan yok"
          text="İlaç ve beslenme bilgileri girildiğinde günlük plan otomatik oluşur."
          action={<Button title="İlaç ekle" icon="add" onPress={() => router.push('/ilaclar/duzenle')} />}
        />
      ) : (
        <View style={{ gap: 6 }}>
          {items.map((t) => {
            const m = CATEGORY_META[t.category];
            const past = minutesOfDay(t.time) < now - 30;
            return (
              <Pressable
                key={t.key}
                onPress={() => toggleTask(t.key)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: t.done }}
                style={[styles.task, t.done && styles.taskDone, !t.done && past && styles.taskLate]}
              >
                <Text style={[styles.time, t.done && { color: colors.textMuted }]}>{t.time}</Text>
                <View style={[styles.icon, { backgroundColor: `${m.color}1A` }]}>
                  <Ionicons name={m.icon} size={18} color={m.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.taskTitle, t.done && styles.strike]}>{t.title}</Text>
                  {t.subtitle ? <Small>{t.subtitle}</Small> : null}
                </View>
                <Ionicons
                  name={t.done ? 'checkmark-circle' : 'ellipse-outline'}
                  size={26}
                  color={t.done ? colors.green : past ? colors.yellow : colors.border}
                />
              </Pressable>
            );
          })}
        </View>
      )}

      <Section title="Özel görevler">
        {custom.map((c) => (
          <Card key={c.id}>
            <Row>
              <P style={{ flex: 1 }}>
                {c.time} — {c.title}
              </P>
              <Pressable onPress={() => removeCustomTask(c.id)} accessibilityLabel="Görevi sil">
                <Ionicons name="trash-outline" size={20} color={colors.red} />
              </Pressable>
            </Row>
          </Card>
        ))}
        {adding ? (
          <Card>
            <Field label="Görev" value={title} onChangeText={setTitle} placeholder="Örn. Göğüs fizyoterapisi" />
            <Field label="Saat (SS:DD)" value={time} onChangeText={setTime} placeholder="10:30" keyboardType="numbers-and-punctuation" />
            <ChipGroup
              options={(Object.keys(CATEGORY_META) as CareTaskCategory[]).map((k) => ({ value: k, label: CATEGORY_META[k].label }))}
              value={cat}
              onChange={(v) => setCat(v as CareTaskCategory)}
            />
            <Row>
              <Button title="Vazgeç" variant="ghost" onPress={() => setAdding(false)} style={{ flex: 1 }} />
              <Button title="Kaydet" onPress={save} style={{ flex: 1 }} />
            </Row>
          </Card>
        ) : (
          <Button title="Özel görev ekle" icon="add" variant="secondary" onPress={() => setAdding(true)} />
        )}
      </Section>

      <Section title="Plan ayarları">
        <Stepper
          label="Pozisyon değişimi (saatte bir)"
          value={care.repositionEveryHours}
          min={0}
          max={6}
          onChange={(v) => updateSettings({ care: { ...care, repositionEveryHours: v } })}
          unit="sa"
        />
        <Small>0 seçilirse pozisyon hatırlatıcısı kapanır. Aralığı sağlık ekibinizin önerisine göre ayarlayın.</Small>
        <Button title="Beslenme planını düzenle" icon="nutrition-outline" variant="secondary" onPress={() => router.push('/beslenme/plan')} />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  task: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  taskDone: { backgroundColor: '#F0F7F3', borderColor: '#CFE8DA' },
  taskLate: { borderColor: colors.yellow, backgroundColor: '#FFFBF0' },
  time: { width: 48, fontWeight: '800', color: colors.primary, fontSize: 15 },
  icon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  taskTitle: { fontSize: 15, fontWeight: '600', color: colors.text },
  strike: { textDecorationLine: 'line-through', color: colors.textMuted },
});
