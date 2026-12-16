import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { encouragementFor } from '@/content/support';
import { ageText } from '@/core/services/emergency';
import { useStore } from '@/core/store';
import { colors, levelColors, radius, spacing } from '@/core/theme';
import { Badge, Callout, Card, H3, ListItem, P, ProgressBar, Row, Section, Small } from '@/core/ui';
import { LEVEL_LABEL } from '@/domain/earlyWarning';
import { formatDate, formatDateTime } from '@/domain/time';
import { Wordmark } from '@/features/Brand';
import { Call112Button } from '@/features/EmergencyButton';
import { useAlerts, useDoseSlots, useLastAssessment, useNow, useTodayTasks } from '@/features/hooks';

const SUPPORT_LABEL: Record<string, string> = {
  trakeostomi: 'Trakeostomi',
  homevent: 'Ev ventilatörü',
  bipap: 'BiPAP',
  cpap: 'CPAP',
  oksijen: 'Oksijen',
};

export default function Home() {
  const router = useRouter();
  const profile = useStore((s) => s.profile);
  const caregiver = useStore((s) => s.settings.activeCaregiver);
  const followUps = useStore((s) => s.followUps);
  const unread = useStore((s) => s.messages.filter((m) => m.from === 'ekip').length);
  const last = useLastAssessment();
  const { items, upcoming, overdue, doneCount } = useTodayTasks();
  const slots = useDoseSlots();
  const { supply, equipment } = useAlerts();
  const now = useNow();

  const lateDoses = slots.filter((s) => s.state === 'gecikti');
  const dueDoses = slots.filter((s) => s.state === 'zamani_geldi');
  const nextFollow = followUps.find((f) => !f.done);
  const level = last?.result.level ?? 'yesil';
  const lc = levelColors[level];
  const stale = !last || now.getTime() - new Date(last.at).getTime() > 12 * 3600 * 1000;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.md, paddingBottom: 48 }}>
        <Row>
          <Image source={require('../../../assets/logo.png')} style={{ width: 34, height: 34 }} />
          <Wordmark size={20} />
          <View style={{ flex: 1 }} />
          <Pressable accessibilityLabel="Asistan" onPress={() => router.push('/asistan')} style={styles.roundBtn}>
            <Ionicons name="sparkles-outline" size={20} color={colors.primary} />
          </Pressable>
          <Pressable accessibilityLabel="Mesajlar" onPress={() => router.push('/tele')} style={styles.roundBtn}>
            <Ionicons name="notifications-outline" size={20} color={colors.primary} />
            {unread > 0 ? <View style={styles.dotBadge} /> : null}
          </Pressable>
          <Pressable accessibilityLabel="Ayarlar" onPress={() => router.push('/ayarlar')} style={styles.roundBtn}>
            <Ionicons name="settings-outline" size={20} color={colors.primary} />
          </Pressable>
        </Row>

        <View>
          <Small>Merhaba,</Small>
          <Text style={styles.title}>{caregiver ?? 'Hoş geldiniz'}</Text>
        </View>

        {profile ? (
          <Card onPress={() => router.push('/profil')}>
            <Row gap={spacing.md}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{profile.name.trim().charAt(0).toLocaleUpperCase('tr')}</Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={styles.childName}>{profile.name}</Text>
                <Small>
                  {ageText(profile.birthDate)}
                  {profile.diagnosis ? ` · ${profile.diagnosis}` : ''}
                </Small>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </Row>
            <View style={styles.wrap}>
              {profile.respiratorySupport.map((r) => (
                <Badge key={r} label={SUPPORT_LABEL[r]} />
              ))}
              <Badge label={`Beslenme: ${profile.feedingRoute.toUpperCase()}`} />
              {profile.allergies.length ? <Badge label={`Alerji: ${profile.allergies.join(', ')}`} color={colors.red} bg={colors.redSoft} /> : null}
            </View>
          </Card>
        ) : (
          <Callout tone="warn" title="Profil eksik">
            <P>Kişiselleştirilmiş plan ve acil bilgi ekranı için çocuğunuzun profilini doldurun.</P>
          </Callout>
        )}

        <Call112Button />

        {/* Erken uyarı durumu */}
        <Card tone={{ bg: lc.bg, fg: lc.fg }} onPress={() => router.push('/erken-uyari')}>
          <Row>
            <View style={[styles.dot, { backgroundColor: lc.fg }]} />
            <H3 style={{ color: lc.fg, flex: 1 }}>{last ? LEVEL_LABEL[level] : 'Durum değerlendirmesi yapılmadı'}</H3>
            <Ionicons name="chevron-forward" size={18} color={lc.fg} />
          </Row>
          <P>
            {last
              ? `Son değerlendirme: ${formatDateTime(last.at)}`
              : '“Çocuğum kötüleşiyor mu?” değerlendirmesi 1 dakika sürer.'}
          </P>
          {stale && last ? <Small>12 saatten eski — yeniden değerlendirmeniz önerilir.</Small> : null}
        </Card>

        {/* Uyarılar */}
        {lateDoses.length > 0 && (
          <Callout tone="danger" title="Geciken ilaç">
            <P>{lateDoses.map((s) => `${s.medication.name} (${s.time})`).join(', ')}</P>
          </Callout>
        )}
        {dueDoses.length > 0 && (
          <Card onPress={() => router.push('/ilaclar')} tone={{ bg: colors.blueSoft, fg: colors.blue }}>
            <Row>
              <Ionicons name="medkit" size={20} color={colors.blue} />
              <H3 style={{ color: colors.blue, flex: 1 }}>Şimdi verilecek ilaç</H3>
            </Row>
            <P>{dueDoses.map((s) => `${s.medication.name} ${s.medication.dose} — ${s.time}`).join('\n')}</P>
          </Card>
        )}
        {[...supply.map((w) => w.message), ...equipment.filter((e) => e.severity === 'kirmizi').map((e) => e.message)].length > 0 && (
          <Callout tone="warn" title="Stok ve cihaz uyarıları">
            {[...supply.map((w) => w.message), ...equipment.map((e) => e.message)].slice(0, 4).map((m) => (
              <P key={m}>• {m}</P>
            ))}
          </Callout>
        )}

        {/* Bugünkü ilerleme */}
        <Section
          title="Bugünkü bakım"
          action={
            <Pressable onPress={() => router.push('/plan')}>
              <Small style={{ color: colors.primary, fontWeight: '700' }}>Tümü</Small>
            </Pressable>
          }
        >
          <Card>
            <Row>
              <P style={{ flex: 1 }}>
                {doneCount}/{items.length} görev tamamlandı
              </P>
              {overdue.length ? <Badge label={`${overdue.length} bekleyen`} color={colors.yellow} bg={colors.yellowSoft} /> : null}
            </Row>
            <ProgressBar value={items.length ? doneCount / items.length : 0} />
            {upcoming.slice(0, 3).map((t) => (
              <Row key={t.key} style={{ marginTop: 4 }}>
                <Text style={styles.time}>{t.time}</Text>
                <P style={{ flex: 1 }}>{t.title}</P>
              </Row>
            ))}
            {items.length === 0 ? <Small>Plan oluşturmak için ilaç ve beslenme bilgilerini girin.</Small> : null}
          </Card>
        </Section>

        <Section title="Hızlı erişim">
          <View style={styles.grid}>
            {QUICK.map((q) => (
              <Pressable key={q.route} style={styles.quick} onPress={() => router.push(q.route as never)}>
                <View style={[styles.quickIcon, { backgroundColor: q.bg }]}>
                  <Ionicons name={q.icon} size={22} color={q.fg} />
                </View>
                <Text style={styles.quickText}>{q.label}</Text>
              </Pressable>
            ))}
          </View>
        </Section>

        {nextFollow && (
          <ListItem
            icon="videocam"
            title={nextFollow.label}
            subtitle={`Planlanan: ${formatDate(nextFollow.dueDate)}`}
            onPress={() => router.push('/tele')}
          />
        )}
        {unread > 0 && <ListItem icon="chatbubbles" title="Sağlık ekibinden mesajlar" subtitle="Tele-izlem" onPress={() => router.push('/tele')} />}

        <Card tone={{ bg: colors.purpleSoft }}>
          <Row>
            <Ionicons name="heart" size={18} color={colors.purple} />
            <P style={{ flex: 1, color: colors.purple, fontWeight: '600' }}>{encouragementFor()}</P>
          </Row>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const QUICK = [
  { label: 'İlaçlarım', route: '/ilaclar', icon: 'medkit' as const, bg: colors.blueSoft, fg: colors.blue },
  { label: 'Beslenme', route: '/beslenme', icon: 'nutrition' as const, bg: colors.greenSoft, fg: colors.green },
  { label: 'Solunum', route: '/modul/solunum', icon: 'cloud' as const, bg: colors.primarySoft, fg: colors.primary },
  { label: 'CPR', route: '/cpr', icon: 'heart-circle' as const, bg: colors.redSoft, fg: colors.red },
  { label: 'Malzeme', route: '/ekipman', icon: 'cube' as const, bg: colors.yellowSoft, fg: colors.yellow },
  { label: 'Tele-izlem', route: '/tele', icon: 'chatbubbles' as const, bg: colors.purpleSoft, fg: colors.purple },
];

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  childName: { fontSize: 18, fontWeight: '800', color: colors.text },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.accent },
  avatarText: { fontSize: 22, fontWeight: '800', color: colors.primary },
  dotBadge: { position: 'absolute', top: 8, right: 9, width: 9, height: 9, borderRadius: 5, backgroundColor: colors.red, borderWidth: 1.5, borderColor: colors.white },
  roundBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  dot: { width: 14, height: 14, borderRadius: 7, marginRight: 8 },
  time: { width: 52, fontWeight: '800', color: colors.primary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  quick: {
    width: '31.5%',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    alignItems: 'center',
    gap: 6,
  },
  quickIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  quickText: { fontSize: 13, fontWeight: '700', color: colors.text },
});
