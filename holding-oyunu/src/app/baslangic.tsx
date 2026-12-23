import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { START_CASH } from '@/game/data';
import { tl } from '@/game/format';
import { useGame } from '@/store';
import { Btn, T } from '@/ui/kit';
import { Scene } from '@/ui/Scene';
import { C, F } from '@/ui/theme';

export default function Start() {
  const start = useGame((s) => s.start);
  const [player, setPlayer] = useState('');
  const [holding, setHolding] = useState('');
  const { top, bottom } = useSafeAreaInsets();
  const go = () => {
    const name = player.trim() || 'Patron';
    start(name, holding.trim() || `${name} Holding`);
  };
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.petrol }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={[st.page, { paddingTop: top + 28, paddingBottom: bottom + 24 }]} keyboardShouldPersistTaps="handled">
        <T style={st.title} accessibilityRole="header">Sıfırdan Holding</T>
        <T c={C.onPetrol} style={{ fontSize: 17, lineHeight: 24 }}>
          Cebinde {tl(START_CASH)} var. Bir dükkân aç, fabrikaya çevir, dünyaya sat ve zenginler listesinin tepesine tırman.
        </T>
        <View style={{ borderRadius: 10, overflow: 'hidden' }}>
          <Scene sector="gida" stage={0} name="Köşe Fırın" day={8} running exporting={false} />
        </View>
        <View style={{ gap: 6 }}>
          <T v="label" c="#fff">Adın</T>
          <TextInput accessibilityLabel="Adın" value={player} onChangeText={setPlayer} maxLength={24} placeholder="Patron" placeholderTextColor={C.muted} style={st.input} />
        </View>
        <View style={{ gap: 6 }}>
          <T v="label" c="#fff">Holdinginin adı</T>
          <TextInput accessibilityLabel="Holdinginin adı" value={holding} onChangeText={setHolding} maxLength={28} placeholder="Patron Holding" placeholderTextColor={C.muted} style={st.input} />
        </View>
        <Btn label="İşe başla" icon="door-open" onPress={go} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: 'center', padding: 20, gap: 18, width: '100%', maxWidth: 480, alignSelf: 'center' },
  title: { fontFamily: F.bold, fontSize: 52, lineHeight: 54, color: C.sign },
  input: { height: 50, borderRadius: 8, backgroundColor: '#fff', paddingHorizontal: 14, fontFamily: F.medium, fontSize: 17, color: C.ink },
});
