import { Barlow_400Regular } from '@expo-google-fonts/barlow/400Regular';
import { Barlow_500Medium } from '@expo-google-fonts/barlow/500Medium';
import { Barlow_600SemiBold } from '@expo-google-fonts/barlow/600SemiBold';
import { BarlowCondensed_600SemiBold } from '@expo-google-fonts/barlow-condensed/600SemiBold';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, AppState, View } from 'react-native';
import { ReducedMotionConfig, ReduceMotion } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { advanceClock, SPEED_MS } from '@/clock';
import { PACES, useReduced, useSettings } from '@/settings';
import { startAudio } from '@/sound';
import { useGame } from '@/store';
import { Celebration } from '@/ui/fx/Celebration';
import { watchGame } from '@/ui/fx/watch';
import { BankruptModal, ChoiceModal, Toast } from '@/ui/Overlays';
import { YearReportModal } from '@/ui/Report';
import { C } from '@/ui/theme';
import { Tutorial } from '@/ui/Tutorial';

/** Oyun saati: hız seçildikçe gün ilerler, uygulama arka plana geçince durur ve kaydeder. */
function useClock() {
  const speed = useGame((s) => s.speed);
  const pace = useSettings((s) => s.pace);
  useEffect(() => {
    if (speed === 0) return;
    let last = Date.now();
    const t = setInterval(() => {
      const now = Date.now();
      if (advanceClock(now - last, SPEED_MS[speed] * PACES[pace])) useGame.getState().tick();
      last = now;
    }, 200);
    return () => clearInterval(t);
  }, [speed, pace]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') return;
      useGame.getState().setSpeed(0);
      useGame.getState().save();
    });
    return () => sub.remove();
  }, []);
}

export default function RootLayout() {
  const [fonts, fontError] = useFonts({ Barlow_400Regular, Barlow_500Medium, Barlow_600SemiBold, BarlowCondensed_600SemiBold, BarlowCondensed_700Bold });
  const ready = useGame((s) => s.ready);
  const playing = useGame((s) => s.game !== null);
  const reduced = useReduced();
  useClock();
  useEffect(() => {
    void useGame.getState().hydrate();
    void useSettings.getState().hydrate();
    const offWatch = watchGame();
    const offAudio = startAudio();
    return () => {
      offWatch();
      offAudio();
    };
  }, []);

  if (!ready || !(fonts || fontError)) {
    return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.petrol }}><ActivityIndicator color={C.sign} /></View>;
  }
  return (
    <SafeAreaProvider>
      <ReducedMotionConfig mode={reduced ? ReduceMotion.Always : ReduceMotion.Never} />
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
        <Stack.Protected guard={playing}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="yeni" />
          <Stack.Screen name="sirket/[id]" />
          <Stack.Screen name="ekip/[id]" />
          <Stack.Screen name="filo/[id]" />
          <Stack.Screen name="finans" />
          <Stack.Screen name="grup" />
          <Stack.Screen name="site/[id]" />
          <Stack.Screen name="siteler" />
          <Stack.Screen name="reklam" />
          <Stack.Screen name="saha/[id]" />
          <Stack.Screen name="yonetim" />
          <Stack.Screen name="icerisi/[id]" />
          <Stack.Screen name="rapor" />
          <Stack.Screen name="kayit" />
          <Stack.Screen name="varlik/[id]" />
          <Stack.Screen name="emirler" />
          <Stack.Screen name="masa" />
          <Stack.Screen name="fon" />
          <Stack.Screen name="vadeli" />
          <Stack.Screen name="coin" />
          <Stack.Screen name="ayarlar" />
          <Stack.Screen name="istatistik" />
          <Stack.Screen name="yasam" />
        </Stack.Protected>
        <Stack.Protected guard={!playing}>
          <Stack.Screen name="baslangic" />
        </Stack.Protected>
      </Stack>
      <Celebration />
      <Tutorial />
      <YearReportModal />
      <ChoiceModal />
      <BankruptModal />
      <Toast />
    </SafeAreaProvider>
  );
}
