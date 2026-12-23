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
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SPEED_MS, useGame } from '@/store';
import { BankruptModal, ChoiceModal, Toast } from '@/ui/Overlays';
import { C } from '@/ui/theme';

/** Oyun saati: hız seçildikçe gün ilerler, uygulama arka plana geçince durur ve kaydeder. */
function useClock() {
  const speed = useGame((s) => s.speed);
  useEffect(() => {
    if (speed === 0) return;
    const t = setInterval(() => useGame.getState().tick(), SPEED_MS[speed]);
    return () => clearInterval(t);
  }, [speed]);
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
  useClock();
  useEffect(() => {
    void useGame.getState().hydrate();
  }, []);

  if (!ready || !(fonts || fontError)) {
    return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.petrol }}><ActivityIndicator color={C.sign} /></View>;
  }
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
        <Stack.Protected guard={playing}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="yeni" />
          <Stack.Screen name="sirket/[id]" />
          <Stack.Screen name="varlik/[id]" />
        </Stack.Protected>
        <Stack.Protected guard={!playing}>
          <Stack.Screen name="baslangic" />
        </Stack.Protected>
      </Stack>
      <ChoiceModal />
      <BankruptModal />
      <Toast />
    </SafeAreaProvider>
  );
}
