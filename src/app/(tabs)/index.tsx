import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { GIF_FOR_CATEGORY } from '@/content/howto';
import { ageText } from '@/core/services/emergency';
import { useStore } from '@/core/store';
import { colors, levelColors, radius, spacing } from '@/core/theme';
import { ProgressBar, type IconName } from '@/core/ui';
import { minutesOfDay, nowTime } from '@/domain/time';
import { Wordmark } from '@/features/Brand';
import { Gif } from '@/features/Gif';
import { useAlerts, useCompleteTask, useDoseSlots, useLastAssessment, useNow, useTodayTasks } from '@/features/hooks';

const LEVEL_TEXT = {
  yesil: { title: 'İyi görünüyor', icon: 'happy' as IconName },
  sari: { title: 'Dikkat — yakından izleyin', icon: 'alert-circle' as IconName },
  kirmizi: { title: 'Acil — hemen yardım alın', icon: 'warning' as IconName },
};

function relative(time: string, now: Date): string {
  const diff = minutesOfDay(time) - minutesOfDay(nowTime(now));
  if (diff <= 0) return 'Şimdi';
  if (diff < 60) return `${diff} dk sonra`;
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  return m ? `${h} sa ${m} dk sonra` : `${h} saat sonra`;
}

export default function Home() {
  const router = useRouter();
  const profile = useStore((s) => s.profile);
  const caregiver = useStore((s) => s.settings.activeCaregiver);
  const hasTeamMsg = useStore((s) => s.messages.some((m) => m.from === 'ekip'));
  const last = useLastAssessment();
  const { items, upcoming, overdue, doneCount } = useTodayTasks();
  const complete = useCompleteTask();
  const slots = useDoseSlots();
  const { supply, equipment } = useAlerts();
  const now = useNow();

  const next = upcoming[0];
  const lateDoses = slots.filter((s) => s.state === 'gecikti');
  const supplyCount = supply.length + equipment.filter((e) => e.severity === 'kirmizi').length;
  const stale = !last || now.getTime() - new Date(last.at).getTime() > 12 * 3600 * 1000;
  const level = last && !stale ? last.result.level : undefined;
  const lc = level ? levelColors[level] : { bg: colors.yellowSoft, fg: colors.yellow };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.top}>
          <Image source={require('../../../assets/logo.png')} style={{ width: 36, height: 36 }} />
          <Wordmark size={21} />
          <View style={{ flex: 1 }} />
          <Pressable accessibilityLabel="Ayarlar" onPress={() => router.push('/ayarlar')} style={styles.roundBtn}>
            <Ionicons name="settings-outline" size={22} color={colors.primary} />
          </Pressable>
        </View>

        <Pressable onPress={() => router.push(profile ? '/profil' : '/profil/duzenle')} style={styles.hello}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profile ? profile.name.trim().charAt(0).toLocaleUpperCase('tr') : '+'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.helloText}>Merhaba{caregiver ? ` ${caregiver}` : ''} 👋</Text>
            <Text style={styles.helloSub}>
              {profile ? `${profile.name} · ${ageText(profile.birthDate)}` : 'Çocuğunuzun bilgilerini ekleyin'}
            </Text>
          </View>
        </Pressable>

        {/* Sıradaki hatırlatma */}
        <View style={styles.nextCard}>
          <Text style={styles.cardLabel}>SIRADAKİ</Text>
          {next ? (
            <>
              <View style={styles.nextRow}>
                <Gif id={GIF_FOR_CATEGORY[next.category] ?? 'hatirlatici'} size={92} style={{ borderRadius: radius.md }} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.nextTime}>{next.time}</Text>
                  <Text style={styles.nextTitle}>{next.title}</Text>
                  <Text style={styles.nextWhen}>{relative(next.time, now)}</Text>
                </View>
              </View>
              <Pressable
                onPress={() => complete(next)}
                style={({ pressed }) => [styles.doneBtn, pressed && { opacity: 0.85 }]}
                accessibilityRole="button"
              >
                <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                <Text style={styles.doneText}>{next.category === 'ilac' ? 'Verdim' : 'Yaptım'}</Text>
              </Pressable>
            </>
          ) : (
            <View style={styles.nextRow}>
              <Gif id="hatirlatici" size={92} style={{ borderRadius: radius.md }} />
              <Text style={[styles.nextTitle, { flex: 1 }]}>
                {items.length ? 'Bugünkü tüm bakımlar tamam. Harikasınız! 🌿' : 'Henüz hatırlatıcı yok. İlaç ve beslenme saatlerini ekleyin.'}
              </Text>
            </View>
          )}
        </View>

        <Pressable onPress={() => router.push('/plan')} style={styles.progress}>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={styles.progressText}>
              Bugün {doneCount}/{items.length} tamamlandı
            </Text>
            <ProgressBar value={items.length ? doneCount / items.length : 0} />
          </View>
          {overdue.length ? (
            <View style={styles.waitBadge}>
              <Text style={styles.waitText}>{overdue.length} bekliyor</Text>
            </View>
          ) : null}
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </Pressable>

        {lateDoses.length > 0 && (
          <Pressable onPress={() => router.push('/ilaclar')} style={[styles.alert, { backgroundColor: colors.redSoft }]}>
            <Ionicons name="medkit" size={22} color={colors.red} />
            <Text style={[styles.alertText, { color: colors.red }]}>
              Geciken ilaç: {lateDoses.map((s) => `${s.medication.name} (${s.time})`).join(', ')}
            </Text>
          </Pressable>
        )}

        {/* Çocuğum nasıl? */}
        <Pressable onPress={() => router.push('/erken-uyari')} style={[styles.howCard, { backgroundColor: lc.bg }]}>
          <Ionicons name={level ? LEVEL_TEXT[level].icon : 'help-circle'} size={34} color={lc.fg} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.howTitle, { color: lc.fg }]}>{level ? LEVEL_TEXT[level].title : 'Çocuğum nasıl?'}</Text>
            <Text style={styles.howSub}>{level ? 'Yeniden kontrol etmek için dokunun' : 'Bugün kontrol edin — 1 dakika sürer'}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={lc.fg} />
        </Pressable>

        <View style={styles.grid}>
          {TILES.map((t) => (
            <Pressable key={t.route} style={({ pressed }) => [styles.tile, pressed && { opacity: 0.85 }]} onPress={() => router.push(t.route as never)}>
              <View style={[styles.tileIcon, { backgroundColor: t.bg }]}>
                <Ionicons name={t.icon} size={28} color={t.fg} />
              </View>
              <Text style={styles.tileText}>{t.label}</Text>
              {t.route === '/ekipman' && supplyCount > 0 ? <View style={styles.dot} /> : null}
            </Pressable>
          ))}
        </View>

        {hasTeamMsg && (
          <Pressable onPress={() => router.push('/tele')} style={[styles.alert, { backgroundColor: colors.purpleSoft }]}>
            <Ionicons name="chatbubbles" size={22} color={colors.purple} />
            <Text style={[styles.alertText, { color: colors.purple }]}>Sağlık ekibinizden mesaj var</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const TILES: { label: string; route: string; icon: IconName; bg: string; fg: string }[] = [
  { label: 'İlaçlar', route: '/ilaclar', icon: 'medkit', bg: colors.blueSoft, fg: colors.blue },
  { label: 'Beslenme', route: '/beslenme', icon: 'nutrition', bg: colors.greenSoft, fg: colors.green },
  { label: 'Ölçümler', route: '/izlem', icon: 'pulse', bg: colors.orangeSoft, fg: colors.orange },
  { label: 'Malzemeler', route: '/ekipman', icon: 'cube', bg: colors.purpleSoft, fg: colors.purple },
];

const styles = StyleSheet.create({
  page: { padding: spacing.lg, gap: spacing.md, paddingBottom: 48 },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  roundBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hello: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.accent },
  avatarText: { fontSize: 22, fontWeight: '800', color: colors.primary },
  helloText: { fontSize: 22, fontWeight: '800', color: colors.text },
  helloSub: { fontSize: 15, color: colors.textMuted, marginTop: 2 },
  nextCard: { backgroundColor: colors.primary, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.md },
  cardLabel: { color: '#CFEBDB', fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  nextRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  nextTime: { color: colors.white, fontSize: 30, fontWeight: '900' },
  nextTitle: { color: colors.white, fontSize: 18, fontWeight: '700', lineHeight: 24 },
  nextWhen: { color: '#CFEBDB', fontSize: 15, fontWeight: '600' },
  doneBtn: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  doneText: { color: colors.primary, fontSize: 18, fontWeight: '900' },
  progress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  progressText: { fontSize: 16, fontWeight: '700', color: colors.text },
  waitBadge: { backgroundColor: colors.yellowSoft, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  waitText: { color: colors.yellow, fontWeight: '800', fontSize: 13 },
  alert: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, borderRadius: radius.lg, padding: spacing.md },
  alertText: { flex: 1, fontSize: 15, fontWeight: '700' },
  howCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderRadius: radius.lg, padding: spacing.lg },
  howTitle: { fontSize: 19, fontWeight: '900' },
  howSub: { fontSize: 14, color: colors.text, marginTop: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'space-between' },
  tile: {
    width: '47.5%',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    gap: 8,
  },
  tileIcon: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  tileText: { fontSize: 17, fontWeight: '800', color: colors.text },
  dot: { position: 'absolute', top: 12, right: 14, width: 12, height: 12, borderRadius: 6, backgroundColor: colors.red },
});
