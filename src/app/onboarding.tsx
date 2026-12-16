import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { DISCLAIMER } from '@/content/meta';
import { useStore } from '@/core/store';
import { colors, spacing } from '@/core/theme';
import { Button, Callout, Card, Field, P, Screen, Small, Toggle } from '@/core/ui';

const FEATURES = [
  { icon: 'calendar' as const, text: 'Saat saat bakım ve ilaç planı, hatırlatıcılar' },
  { icon: 'speedometer' as const, text: '“Çocuğum kötüleşiyor mu?” yeşil-sarı-kırmızı erken uyarı' },
  { icon: 'alert-circle' as const, text: 'Acil durum adımları, CPR ve tek dokunuşla 112' },
  { icon: 'school' as const, text: 'Eğitim videoları, beceri listeleri ve simülasyonlar' },
  { icon: 'chatbubbles' as const, text: 'Sağlık ekibinizle tele-izlem' },
];

export default function Onboarding() {
  const router = useRouter();
  const updateSettings = useStore((s) => s.updateSettings);
  const loadDemoData = useStore((s) => s.loadDemoData);
  const [step, setStep] = useState(0);
  const [accepted, setAccepted] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');

  const finish = () => {
    const caregivers = name.trim() ? [name.trim()] : [];
    updateSettings({ onboarded: true, caregivers, activeCaregiver: caregivers[0], participantCode: code.trim() || undefined });
    setTimeout(() => router.push('/profil/duzenle'), 50);
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.hero}>
        <View style={styles.logo}>
          <Ionicons name="compass" size={48} color={colors.white} />
        </View>
        <Text style={styles.title}>Bakım Pusulası</Text>
        <P muted style={{ textAlign: 'center' }}>
          Teknolojiye bağımlı çocukların evde güvenli bakımı için aileler ve sağlık ekibi birlikte.
        </P>
      </View>

      {step === 0 && (
        <>
          <Card>
            {FEATURES.map((f) => (
              <View key={f.text} style={styles.feature}>
                <Ionicons name={f.icon} size={22} color={colors.primary} />
                <P style={{ flex: 1 }}>{f.text}</P>
              </View>
            ))}
          </Card>
          <Callout tone="warn" title="Önemli">
            <P>{DISCLAIMER}</P>
          </Callout>
          <Toggle label="Okudum ve anladım" value={accepted} onChange={setAccepted} />
          <Button title="Devam" icon="arrow-forward" disabled={!accepted} onPress={() => setStep(1)} size="lg" />
        </>
      )}

      {step === 1 && (
        <>
          <Card>
            <Field label="Adınız / bakımveren rolünüz" value={name} onChangeText={setName} placeholder="Örn. Anne, Ayşe" />
            <Field
              label="Katılımcı kodu (isteğe bağlı)"
              value={code}
              onChangeText={setCode}
              placeholder="Sağlık ekibinizin verdiği kod"
              hint="Araştırma kapsamında takip ediliyorsanız ekibinizin verdiği kodu girin."
              autoCapitalize="characters"
            />
          </Card>
          <Button title="Çocuğumun profilini oluştur" icon="person-add" onPress={finish} size="lg" />
          <Button
            title="Örnek verilerle incele"
            variant="secondary"
            icon="eye-outline"
            onPress={() => {
              loadDemoData();
              router.replace('/');
            }}
          />
          <Small style={{ textAlign: 'center' }}>Örnek veriler kurgusaldır; Ayarlar’dan silinebilir.</Small>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: spacing.sm, marginVertical: spacing.xl },
  logo: { width: 88, height: 88, borderRadius: 44, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 30, fontWeight: '900', color: colors.primary },
  feature: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', paddingVertical: 4 },
});
