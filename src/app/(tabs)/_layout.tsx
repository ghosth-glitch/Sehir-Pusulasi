import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';

import { colors } from '@/core/theme';
import type { IconName } from '@/core/ui';

const icon = (name: IconName) =>
  function TabBarIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Ionicons name={name} color={color as string} size={size} />;
  };

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        headerTitleStyle: { color: colors.text, fontWeight: '700' },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Ana Sayfa', headerShown: false, tabBarIcon: icon('home') }} />
      <Tabs.Screen name="plan" options={{ title: 'Bakım Planı', tabBarIcon: icon('calendar') }} />
      <Tabs.Screen name="izlem" options={{ title: 'İzlem', tabBarIcon: icon('pulse') }} />
      <Tabs.Screen
        name="acil"
        options={{
          title: 'Acil',
          tabBarIcon: icon('alert-circle'),
          tabBarActiveTintColor: colors.red,
          headerTitle: 'Acil Durumda Ne Yapmalıyım?',
        }}
      />
      <Tabs.Screen name="menu" options={{ title: 'Menü', headerTitle: 'Tüm Modüller', tabBarIcon: icon('grid') }} />
    </Tabs>
  );
}
