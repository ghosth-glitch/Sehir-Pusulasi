import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TopBar } from '@/ui/TopBar';
import { Sym } from '@/ui/kit';
import { C, F } from '@/ui/theme';

const icon = (name: string) =>
  function TabIcon({ color }: { color: ColorValue }) {
    return <Sym name={name} size={25} color={color as string} />;
  };

export default function TabsLayout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        header: () => <TopBar />,
        tabBarActiveTintColor: C.petrol,
        tabBarInactiveTintColor: C.muted,
        tabBarLabelStyle: { fontFamily: F.semi, fontSize: 12, lineHeight: 16 },
        tabBarStyle: { backgroundColor: C.card, borderTopColor: C.line, height: 72 + bottom, paddingTop: 4, paddingBottom: bottom },
        sceneStyle: { backgroundColor: C.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Şirketler', tabBarIcon: icon('factory') }} />
      <Tabs.Screen name="piyasa" options={{ title: 'Piyasa', tabBarIcon: icon('chart-line') }} />
      <Tabs.Screen name="banka" options={{ title: 'Banka', tabBarIcon: icon('bank') }} />
      <Tabs.Screen name="haberler" options={{ title: 'Haberler', tabBarIcon: icon('newspaper-variant') }} />
      <Tabs.Screen name="zirve" options={{ title: 'Zirve', tabBarIcon: icon('trophy') }} />
    </Tabs>
  );
}
