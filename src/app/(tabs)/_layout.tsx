import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StyleSheet, Text, View, type ColorValue } from 'react-native';

import { colors } from '@/core/theme';
import type { IconName } from '@/core/ui';

const icon = (name: IconName, activeName?: IconName) =>
  function TabBarIcon({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) {
    return <Ionicons name={focused && activeName ? activeName : name} color={color as string} size={size} />;
  };

/** Ortada, sekme çubuğundan taşan kırmızı 112 düğmesi (telefon simgesi + 112) */
function Icon112() {
  return (
    <View style={styles.sos}>
      <Ionicons name="call" size={22} color={colors.white} />
      <Text style={styles.sosText}>112</Text>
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
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
        tabBarStyle: { height: 68, paddingTop: 6, borderTopColor: colors.border },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Ana Sayfa', headerShown: false, tabBarIcon: icon('home-outline', 'home') }} />
      <Tabs.Screen name="plan" options={{ title: 'Hatırlatıcı', headerTitle: 'Hatırlatıcılar', tabBarIcon: icon('alarm-outline', 'alarm') }} />
      <Tabs.Screen
        name="acil"
        options={{
          title: '112',
          headerTitle: 'Acil Durum',
          tabBarIcon: Icon112,
          tabBarLabel: () => null,
          tabBarAccessibilityLabel: 'Acil durum ve 112',
        }}
      />
      <Tabs.Screen name="nasil" options={{ title: 'Rehber', headerTitle: 'Nasıl Yapılır?', tabBarIcon: icon('play-circle-outline', 'play-circle') }} />
      <Tabs.Screen name="menu" options={{ title: 'Diğer', headerTitle: 'Diğer', tabBarIcon: icon('menu-outline', 'menu') }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  sos: {
    width: 66,
    height: 66,
    borderRadius: 33,
    marginTop: -30,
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
  sosText: { color: colors.white, fontWeight: '900', fontSize: 14, marginTop: -1 },
});
