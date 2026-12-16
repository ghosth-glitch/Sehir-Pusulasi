import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useHydrated, useStore } from '@/core/store';
import { colors } from '@/core/theme';
import { addNotificationResponseListener, configureNotifications, syncReminders } from '@/core/services/notifications';
import { buildDailyTasks } from '@/domain/carePlan';

configureNotifications();

function useReminderSync() {
  const profile = useStore((s) => s.profile);
  const meds = useStore((s) => s.medications);
  const feeding = useStore((s) => s.feedingPlan);
  const custom = useStore((s) => s.customTasks);
  const settings = useStore((s) => s.settings);
  const tasks = useMemo(
    () => buildDailyTasks(profile, meds, feeding, custom, settings.care),
    [profile, meds, feeding, custom, settings.care],
  );
  useEffect(() => {
    if (!settings.onboarded) return;
    const t = setTimeout(() => {
      syncReminders(tasks, settings.notificationsEnabled).catch(() => {});
    }, 800); // art arda düzenlemelerde tek senkron
    return () => clearTimeout(t);
  }, [tasks, settings.notificationsEnabled, settings.onboarded]);
}

function OnboardingGate() {
  const onboarded = useStore((s) => s.settings.onboarded);
  const segments = useSegments();
  const router = useRouter();
  useEffect(() => {
    const inOnboarding = segments[0] === 'onboarding';
    if (!onboarded && !inOnboarding) router.replace('/onboarding');
    else if (onboarded && inOnboarding) router.replace('/');
  }, [onboarded, segments, router]);
  return null;
}

export default function RootLayout() {
  const hydrated = useHydrated();
  const router = useRouter();
  useReminderSync();

  useEffect(() => addNotificationResponseListener((route) => router.push(route as never)), [router]);

  if (!hydrated) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <OnboardingGate />
      <Stack
        screenOptions={{
          headerTintColor: colors.primary,
          headerTitleStyle: { color: colors.text, fontWeight: '700' },
          headerStyle: { backgroundColor: colors.card },
          contentStyle: { backgroundColor: colors.bg },
          headerBackTitle: 'Geri',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="acil-bilgi" options={{ headerShown: false, presentation: 'fullScreenModal' }} />
        <Stack.Screen name="erken-uyari" options={{ title: 'Çocuğum nasıl?' }} />
        <Stack.Screen name="izlem" options={{ title: 'Ölçüm kayıtları' }} />
        <Stack.Screen name="asistan" options={{ title: 'Soru Sor' }} />
        <Stack.Screen name="raporlar" options={{ title: 'Rapor al' }} />
        <Stack.Screen name="ayarlar" options={{ title: 'Ayarlar' }} />
        <Stack.Screen name="sss" options={{ title: 'Sık Sorulan Sorular' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
