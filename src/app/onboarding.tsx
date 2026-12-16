import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { DISCLAIMER } from '@/content/meta';
import { useStore } from '@/core/store';
import { colors, spacing } from '@/core/theme';
import { Button, Card, Field, P, Screen, Small, Toggle } from '@/core/ui';
import { Logo } from '@/features/Brand';

const FEATURES = [
  { icon: 'alarm' as const, color: colors.primary, text: 'İlaç ve bakım saatlerini hatırlatır' },
  { icon: 'play-circle' as const, color: colors.blue, text: 'Nasıl yapılacağını hareketli görsellerle gösterir' },
  { icon: 'call' as const, color: colors.red, text: 'Acil durumda tek dokunuşla 112' },
];

export default function Onboarding() {
  const router = useRouter();
  const updateSettings = useStore((s) => s.updateSettings);
  const loadDemoData = useStore((s) => s.loadDemoData);
  const [step, setStep] = useState(0);
  const [accepted, setAccepted] = useState(false);
  const [name, setName] = useState('');

  const finish = () => {
    const caregivers = name.trim() ? [name.trim()] : [];
    updateSettings({ onboarded: true, caregivers, activeCaregiver: caregivers[0], });
    setTimeout(() => router.push('/profil/duzenle'), 50);
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <View style={styles.hero}>
        <Logo size={120} tagline />

      </View>

      {step === 0 && (
        <>
          <Card>
            {FEATURES.map((f) => (
              <View key={f.text} style={styles.feature}>
                <View style={[styles.fIcon, { backgroundColor: `${f.color}1A` }]}>
                  <Ionicons name={f.icon} size={26} color={f.color} />
                </View>
                <P style={{ flex: 1, fontSize: 17, fontWeight: '700' }}>{f.text}</P>
              </View>
            ))}
          </Card>
          <Small style={{ textAlign: 'center' }}>{DISCLAIMER}</Small>
          <Toggle label="Okudum ve anladım" value={accepted} onChange={setAccepted} />
          <Button title="Devam" icon="arrow-forward" disabled={!accepted} onPress={() => setStep(1)} size="lg" />
        </>
      )}

      {step === 1 && (
        <>
          <Card>
            <Field label="Size nasıl seslenelim?" value={name} onChangeText={setName} placeholder="Örn. Ayşe" />
          </Card>
          <Button title="Çocuğumun bilgilerini gir" icon="arrow-forward" onPress={finish} size="lg" />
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
  hero: { alignItems: 'center', gap: spacing.md, marginTop: spacing.xl, marginBottom: spacing.md },
  feature: { flexDirection: 'row', gap: spacing.md, alignItems: 'center', paddingVertical: 6 },
  fIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
});
