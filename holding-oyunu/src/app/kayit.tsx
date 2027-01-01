import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { View } from 'react-native';

import { useGame } from '@/store';
import { Card, Row, Screen, Section, Sym, T } from '@/ui/kit';
import { clock, Slots } from '@/ui/Slots';
import { TopBar } from '@/ui/TopBar';
import { C } from '@/ui/theme';

export default function SaveScreen() {
  const last = useGame((s) => s.lastSaved);
  useFocusEffect(
    useCallback(() => {
      const { speed, setSpeed } = useGame.getState();
      setSpeed(0);
      return () => setSpeed(speed);
    }, []),
  );
  return (
    <View style={{ flex: 1 }}>
      <TopBar back="Kayıtlar" settings={false} />
      <Screen>
        <Card>
          <Row style={{ gap: 10 }}>
            <Sym name="autorenew" color={C.up} size={26} />
            <View style={{ flex: 1 }}><T v="label">Otomatik kayıt açık</T><T v="small">{last ? `Son kayıt: ${clock(last)}` : 'Oyun ilerledikçe kendiliğinden kaydedilir.'}</T></View>
          </Row>
        </Card>
        <Section title="Kayıt yuvaların"><Slots onLoaded={() => router.dismissTo('/')} /></Section>
        <T v="small">Kayıtlar yalnız bu cihazda durur. Uygulamayı ya da tarayıcı verisini silersen kaybolur.</T>
      </Screen>
    </View>
  );
}
