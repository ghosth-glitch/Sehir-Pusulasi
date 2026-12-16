import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { notify } from '@/core/dialog';
import { useStore } from '@/core/store';
import { colors, radius, spacing } from '@/core/theme';
import { Button, EmptyState, Field, P, ProgressBar, Screen, Section, Small, Stepper, type IconName } from '@/core/ui';
import { CATEGORY_META } from '@/features/categories';
import { minutesOfDay, nowTime, pad } from '@/domain/time';
import type { CareTaskCategory } from '@/domain/types';
import { Gif } from '@/features/Gif';
import { useCompleteTask, useNow, useTodayTasks } from '@/features/hooks';

const PARTS: { label: string; icon: IconName; from: number; to: number }[] = [
  { label: 'Sabah', icon: 'sunny-outline', from: 5 * 60, to: 12 * 60 },
  { label: 'Öğle', icon: 'partly-sunny-outline', from: 12 * 60, to: 17 * 60 },
  { label: 'Akşam', icon: 'cloudy-night-outline', from: 17 * 60, to: 22 * 60 },
  { label: 'Gece', icon: 'moon-outline', from: 22 * 60, to: 29 * 60 },
];
const partOf = (min: number) => PARTS.findIndex((p) => (min < 5 * 60 ? min + 1440 : min) >= p.from && (min < 5 * 60 ? min + 1440 : min) < p.to);

/** Kendi eklenen hatırlatıcılar için hazır türler */
const ADD_TYPES: { cat: CareTaskCategory; title: string }[] = [
  { cat: 'aspirasyon', title: 'Balgam çekme' },
  { cat: 'pozisyon', title: 'Pozisyon değiştirme' },
  { cat: 'izlem', title: 'Ölçüm yap' },
  { cat: 'cihaz', title: 'Cihaz kontrolü' },
  { cat: 'diger', title: '' },
];

export default function RemindersScreen() {
  const router = useRouter();
  const { items, doneCount } = useTodayTasks();
  const complete = useCompleteTask();
  const custom = useStore((s) => s.customTasks);
  const upsertCustomTask = useStore((s) => s.upsertCustomTask);
  const removeCustomTask = useStore((s) => s.removeCustomTask);
  const care = useStore((s) => s.settings.care);
  const notificationsOn = useStore((s) => s.settings.notificationsEnabled);
  const updateSettings = useStore((s) => s.updateSettings);
  const now = useNow();
  const nowMin = minutesOfDay(nowTime(now));

  const [adding, setAdding] = useState(false);
  const [type, setType] = useState(ADD_TYPES[0]);
  const [title, setTitle] = useState(ADD_TYPES[0].title);
  const [hour, setHour] = useState(() => (now.getHours() + 1) % 24);
  const [minute, setMinute] = useState(0);

  const [showPast, setShowPast] = useState(false);
  // Saati 30 dk'dan fazla geçmiş olanlar katlanır: ekranda önce "şimdi ve sonrası" görünür
  const { past, groups } = useMemo(() => {
    const isPast = (t: (typeof items)[number]) => minutesOfDay(t.time) < nowMin - 30;
    const pastItems = items.filter(isPast);
    const visible = showPast ? items : items.filter((t) => !isPast(t));
    return {
      past: {
        total: pastItems.length,
        waiting: pastItems.filter((t) => !t.done).length,
      },
      groups: PARTS.map((p, i) => ({
        ...p,
        items: visible.filter((t) => partOf(minutesOfDay(t.time)) === i),
      })).filter((g) => g.items.length),
    };
  }, [items, nowMin, showPast]);

  const save = () => {
    if (!title.trim()) {
      notify('Ad yazın', 'Hatırlatıcıya bir ad verin.');
      return;
    }
    upsertCustomTask({
      title: title.trim(),
      time: `${pad(hour)}:${pad(minute)}`,
      category: type.cat,
    });
    setAdding(false);
  };

  return (
    <Screen>
      <View style={styles.bell}>
        <Ionicons
          name={notificationsOn ? 'notifications' : 'notifications-off-outline'}
          size={26}
          color={notificationsOn ? colors.primary : colors.textMuted}
        />
        <View style={{ flex: 1 }}>
          <Text style={styles.bellTitle}>{notificationsOn ? 'Telefon size hatırlatacak' : 'Bildirimler kapalı'}</Text>
          <Small>{notificationsOn ? 'Saati gelince bildirim gelir' : 'Açarsanız saati gelince haber veririz'}</Small>
        </View>
        <Switch
          value={notificationsOn}
          onValueChange={(v) => updateSettings({ notificationsEnabled: v })}
          trackColor={{ true: colors.accent, false: colors.border }}
          thumbColor={colors.white}
          accessibilityLabel="Bildirimler"
        />
      </View>

      <View style={{ gap: 6 }}>
        <P style={{ fontWeight: '700' }}>
          Bugün {doneCount}/{items.length} tamamlandı
        </P>
        <ProgressBar value={items.length ? doneCount / items.length : 0} color={colors.green} />
      </View>

      {items.length === 0 ? (
        <EmptyState
          icon="alarm-outline"
          title="Henüz hatırlatıcı yok"
          text="İlaç ve beslenme saatlerini girince hatırlatıcılar kendiliğinden oluşur."
          action={<Button title="İlaç ekle" icon="add" onPress={() => router.push('/ilaclar/duzenle')} />}
        />
      ) : (
        <>
          {past.total > 0 ? (
            <Pressable onPress={() => setShowPast(!showPast)} style={styles.pastRow} accessibilityRole="button">
              <Ionicons name={showPast ? 'chevron-up' : 'time-outline'} size={20} color={colors.textMuted} />
              <Text style={styles.pastText}>
                {showPast ? 'Geçmiş saatleri gizle' : `Geçmiş saatler (${past.total})`}
                {past.waiting ? ` · ${past.waiting} yapılmadı` : ''}
              </Text>
              <Ionicons name={showPast ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textMuted} />
            </Pressable>
          ) : null}
          {groups.map((g) => (
            <View key={g.label} style={{ gap: 8 }}>
              <View style={styles.partHead}>
                <Ionicons name={g.icon} size={20} color={colors.textMuted} />
                <Text style={styles.partText}>{g.label}</Text>
              </View>
              {g.items.map((t) => {
                const m = CATEGORY_META[t.category];
                const late = !t.done && minutesOfDay(t.time) < nowMin - 30;
                return (
                  <Pressable
                    key={t.key}
                    onPress={() => complete(t)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: t.done }}
                    accessibilityLabel={`${t.time} ${t.title}`}
                    style={[styles.task, t.done && styles.taskDone, late && styles.taskLate]}
                  >
                    <Text style={[styles.time, t.done && { color: colors.textMuted }]} numberOfLines={1}>
                      {t.time}
                    </Text>
                    <View style={[styles.icon, { backgroundColor: `${m.color}1A` }]}>
                      <Ionicons name={m.icon} size={20} color={m.color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.taskTitle, t.done && styles.strike]}>{t.title}</Text>
                      {t.subtitle && !t.done ? <Small>{t.subtitle}</Small> : null}
                      {late ? <Text style={styles.lateText}>Zamanı geçti</Text> : null}
                    </View>
                    <Ionicons
                      name={t.done ? 'checkmark-circle' : 'ellipse-outline'}
                      size={34}
                      color={t.done ? colors.green : late ? colors.yellow : colors.border}
                    />
                  </Pressable>
                );
              })}
            </View>
          ))}
        </>
      )}

      <Section title="Kendi hatırlatıcılarım">
        {custom.map((c) => (
          <View key={c.id} style={styles.customRow}>
            <Text style={styles.time}>{c.time}</Text>
            <Text style={[styles.taskTitle, { flex: 1 }]}>{c.title}</Text>
            <Pressable onPress={() => removeCustomTask(c.id)} accessibilityLabel="Hatırlatıcıyı sil" hitSlop={10}>
              <Ionicons name="trash-outline" size={22} color={colors.red} />
            </Pressable>
          </View>
        ))}
        {adding ? (
          <View style={styles.addBox}>
            <Gif id="hatirlatici" size={84} style={{ alignSelf: 'center' }} />
            <Text style={styles.label}>Ne için?</Text>
            <View style={styles.typeRow}>
              {ADD_TYPES.map((a) => {
                const m = CATEGORY_META[a.cat];
                const on = a === type;
                return (
                  <Pressable
                    key={a.cat}
                    onPress={() => {
                      setType(a);
                      setTitle(a.title);
                    }}
                    style={[
                      styles.type,
                      on && {
                        borderColor: m.color,
                        backgroundColor: `${m.color}14`,
                      },
                    ]}
                  >
                    <Ionicons name={m.icon} size={22} color={m.color} />
                    <Text style={styles.typeText}>{a.cat === 'diger' ? 'Diğer' : m.label}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Field label="Adı" value={title} onChangeText={setTitle} placeholder="Örn. Göğüs fizyoterapisi" />
            <Text style={styles.label}>Saat</Text>
            <View style={styles.clock}>
              <View style={{ flex: 1 }}>
                <Stepper label="Saat" value={hour} min={0} max={23} onChange={setHour} />
              </View>
              <Text style={styles.clockText}>
                {pad(hour)}:{pad(minute)}
              </Text>
            </View>
            <View style={styles.typeRow}>
              {[0, 15, 30, 45].map((mm) => (
                <Pressable key={mm} onPress={() => setMinute(mm)} style={[styles.minute, minute === mm && styles.minuteOn]}>
                  <Text style={[styles.minuteText, minute === mm && { color: colors.white }]}>:{pad(mm)}</Text>
                </Pressable>
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: spacing.sm }}>
              <Button title="Vazgeç" variant="ghost" onPress={() => setAdding(false)} style={{ flex: 1 }} />
              <Button title="Kaydet" icon="checkmark" onPress={save} style={{ flex: 1 }} />
            </View>
          </View>
        ) : (
          <Button title="Hatırlatıcı ekle" icon="add-circle" size="lg" onPress={() => setAdding(true)} />
        )}
      </Section>

      <Section title="Ayarlar">
        <Stepper
          label="Pozisyon hatırlatması (kaç saatte bir)"
          value={care.repositionEveryHours}
          min={0}
          max={6}
          onChange={(v) => updateSettings({ care: { ...care, repositionEveryHours: v } })}
          unit="sa"
        />
        <Small>0 seçerseniz pozisyon hatırlatması kapanır.</Small>
        <Button title="Beslenme saatlerini düzenle" icon="nutrition-outline" variant="secondary" onPress={() => router.push('/beslenme/plan')} />
        <Button title="İlaç saatlerini düzenle" icon="medkit-outline" variant="secondary" onPress={() => router.push('/ilaclar')} />
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  bell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  bellTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  partHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: spacing.sm,
  },
  partText: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  task: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    minHeight: 68,
  },
  taskDone: { backgroundColor: '#F0F7F3', borderColor: '#CFE8DA' },
  taskLate: { borderColor: colors.yellow, backgroundColor: '#FFFBF0' },
  time: { width: 60, fontWeight: '900', color: colors.primary, fontSize: 16 },
  pastRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    padding: spacing.md,
  },
  pastText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: colors.textMuted,
  },
  icon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  strike: { textDecorationLine: 'line-through', color: colors.textMuted },
  lateText: {
    color: colors.yellow,
    fontWeight: '800',
    fontSize: 13,
    marginTop: 2,
  },
  customRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  addBox: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  label: { fontSize: 15, fontWeight: '800', color: colors.text },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  type: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    minWidth: 92,
  },
  typeText: { fontSize: 13, fontWeight: '700', color: colors.text },
  clock: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  clockText: {
    fontSize: 34,
    fontWeight: '900',
    color: colors.primary,
    minWidth: 100,
    textAlign: 'right',
  },
  minute: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  minuteOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  minuteText: { fontSize: 16, fontWeight: '800', color: colors.text },
});
