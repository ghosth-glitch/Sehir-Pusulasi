import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { play } from '@/sound';
import { Bounce } from '@/ui/fx/motion';
import { TopBar } from '@/ui/TopBar';
import { Sym } from '@/ui/kit';
import { C, F } from '@/ui/theme';
import { TutorialTarget } from '@/ui/Tutorial';

const icon = (name: string, target: string) =>
  function TabIcon({ color, focused }: { color: ColorValue; focused: boolean }) {
    return <TutorialTarget id={target} radius={14} inset={4}><Bounce beat={focused}><Sym name={name} size={26} color={color as string} /></Bounce></TutorialTarget>;
  };

export default function TabsLayout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenListeners={{ tabPress: () => play('dokunus') }}
      screenOptions={{
        header: () => <TopBar />,
        tabBarActiveTintColor: C.petrol,
        tabBarInactiveTintColor: C.muted,
        tabBarLabelStyle: { fontFamily: F.semi, fontSize: 12, lineHeight: 16 },
        tabBarStyle: { backgroundColor: C.card, borderTopWidth: 0, boxShadow: '0px -3px 14px rgba(13, 63, 61, 0.14)', height: 72 + bottom, paddingTop: 4, paddingBottom: bottom },
        sceneStyle: { backgroundColor: C.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Şirketler', tabBarIcon: icon('factory', 'sekme-sirketler') }} />
      <Tabs.Screen name="piyasa" options={{ title: 'Piyasa', tabBarIcon: icon('chart-line', 'sekme-piyasa') }} />
      <Tabs.Screen name="banka" options={{ title: 'Banka', tabBarIcon: icon('bank', 'sekme-banka') }} />
      <Tabs.Screen name="devlet" options={{ title: 'Ülkeler', tabBarIcon: icon('earth', 'sekme-ulkeler') }} />
      <Tabs.Screen name="haberler" options={{ title: 'Haberler', tabBarIcon: icon('newspaper-variant', 'sekme-haberler') }} />
      <Tabs.Screen name="zirve" options={{ title: 'Zirve', tabBarIcon: icon('trophy', 'sekme-zirve') }} />
    </Tabs>
  );
}
