import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StyleSheet, Text, View, type ColorValue } from 'react-native';

import { colors } from '@/core/theme';
import type { IconName } from '@/core/ui';

const icon = (name: IconName, activeName?: IconName) =>
  function TabBarIcon({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) {
    return <Ionicons name={focused && activeName ? activeName : name} color={color as string} size={size} />;
  };

/** Ortada, sekme çubuğundan taşan kırmızı SOS düğmesi */
function SosIcon() {
  return (
    <View style={styles.sos}>
      <Text style={styles.sosText}>SOS</Text>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        headerTitleStyle: { color: colors.text, fontWeight: '700' },
        headerTitleAlign: 'center',
        headerShadowVisible: false,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarStyle: { height: 64, paddingTop: 6, borderTopColor: colors.border },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Ana Sayfa', headerShown: false, tabBarIcon: icon('home-outline', 'home') }} />
      <Tabs.Screen name="plan" options={{ title: 'Bakım Planı', headerTitle: 'Günlük Bakım', tabBarIcon: icon('calendar-outline', 'calendar') }} />
      <Tabs.Screen
        name="acil"
        options={{
          title: 'Acil',
          headerTitle: 'Acil Durum',
          tabBarIcon: SosIcon,
          tabBarActiveTintColor: colors.red,
          tabBarInactiveTintColor: colors.red,
          tabBarAccessibilityLabel: 'Acil durum ve 112',
        }}
      />
      <Tabs.Screen name="izlem" options={{ title: 'İzlem', headerTitle: 'Günlük İzlem', tabBarIcon: icon('pulse-outline', 'pulse') }} />
      <Tabs.Screen name="menu" options={{ title: 'Menü', headerTitle: 'Tüm Modüller', tabBarIcon: icon('grid-outline', 'grid') }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  sos: {
    width: 58,
    height: 58,
    borderRadius: 29,
    marginTop: -26,
    backgroundColor: colors.red,
    borderWidth: 4,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.red,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  sosText: { color: colors.white, fontWeight: '900', fontSize: 15, letterSpacing: 0.5 },
});
