import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ageText, call112, sendEmergencySms } from '@/core/services/emergency';
import { useStore } from '@/core/store';
import { colors, radius, spacing } from '@/core/theme';

/**
 * 112 aranırken açılan acil bilgi ekranı. Büyük yazı, yüksek kontrast;
 * görevliye okunacak bilgileri tek ekranda toplar.
 */
export default function EmergencyInfo() {
  const router = useRouter();
  const p = useStore((s) => s.profile);
  const allMeds = useStore((s) => s.medications);
  const meds = useMemo(() => allMeds.filter((m) => m.active), [allMeds]);
  const rs = p?.respiratorySupport ?? [];
  const smsTargets = (p?.contacts ?? []).filter((c) => c.role === 'yakin' || c.role === 'hemsire' || c.role === 'evde_bakim').map((c) => c.phone);

  const rows: [string, string, boolean?][] = p
    ? [
        ['Çocuk', `${p.name}, ${ageText(p.birthDate)}${p.weightKg ? `, ${p.weightKg} kg` : ''}`],
        ['Tanı', p.diagnosis ?? '-'],
        ['Trakeostomi', rs.includes('trakeostomi') ? `VAR ${p.trachSize ?? ''}` : 'Yok', rs.includes('trakeostomi')],
        ['Ventilatör', rs.includes('homevent') ? 'BAĞIMLI' : rs.includes('bipap') || rs.includes('cpap') ? 'Gece BiPAP/CPAP' : 'Yok', rs.includes('homevent')],
        ['Oksijen', rs.includes('oksijen') ? `VAR ${p.oxygenFlowLpm ? `${p.oxygenFlowLpm} L/dk` : ''}` : 'Yok', rs.includes('oksijen')],
        ['Beslenme', p.feedingRoute === 'oral' ? 'Ağızdan' : p.feedingRoute.toUpperCase(), p.feedingRoute !== 'oral'],
        ['Nöbet öyküsü', p.seizurePlan.hasSeizureHistory ? `VAR${p.seizurePlan.rescueMedication ? ` — ${p.seizurePlan.rescueMedication}` : ''}` : 'Yok', p.seizurePlan.hasSeizureHistory],
        ['Alerji', p.allergies.length ? p.allergies.join(', ') : 'Bilinen yok', p.allergies.length > 0],
        ['Olağan SpO₂', p.baseline.usualSpo2 ? `%${p.baseline.usualSpo2}` : '-'],
        ['İlaçlar', meds.map((m) => `${m.name} ${m.dose}`).join(', ') || '-'],
        ['Adres', p.address ?? '-'],
        ['Ebeveyn tel', p.parentPhone ?? '-'],
      ]
    : [];

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Ionicons name="medkit" size={26} color={colors.white} />
        <Text style={styles.headerText}>ACİL BİLGİ</Text>
        <View style={{ flex: 1 }} />
        <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} accessibilityLabel="Kapat" hitSlop={12}>
          <Ionicons name="close" size={30} color={colors.white} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: 8 }}>
        {!p ? <Text style={styles.value}>Profil bilgisi girilmemiş.</Text> : null}
        {rows.map(([k, v, highlight]) => (
          <View key={k} style={[styles.row, highlight && styles.highlight]}>
            <Text style={styles.key}>{k}</Text>
            <Text style={[styles.value, highlight && { color: colors.red }]}>{v}</Text>
          </View>
        ))}
      </ScrollView>
      <View style={styles.footer}>
        <Pressable style={[styles.btn, { backgroundColor: colors.red }]} onPress={() => call112()}>
          <Ionicons name="call" size={22} color={colors.white} />
          <Text style={styles.btnText}>112’yi ara</Text>
        </Pressable>
        <Pressable
          style={[styles.btn, { backgroundColor: colors.primary }]}
          onPress={() => sendEmergencySms(smsTargets, p)}
          accessibilityHint="Yakınlarınıza acil durum SMS'i gönderir"
        >
          <Ionicons name="chatbox-ellipses" size={22} color={colors.white} />
          <Text style={styles.btnText}>Yakına haber ver</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFF7F7' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.red, padding: spacing.lg },
  headerText: { color: colors.white, fontSize: 24, fontWeight: '900', letterSpacing: 1 },
  row: { backgroundColor: colors.white, borderRadius: radius.md, padding: spacing.md, borderWidth: 1, borderColor: '#F3D0D0' },
  highlight: { borderColor: colors.red, borderWidth: 2 },
  key: { fontSize: 13, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase' },
  value: { fontSize: 20, fontWeight: '700', color: colors.text },
  footer: { flexDirection: 'row', gap: 10, padding: spacing.lg },
  btn: { flex: 1, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: radius.lg },
  btnText: { color: colors.white, fontSize: 16, fontWeight: '800' },
});
