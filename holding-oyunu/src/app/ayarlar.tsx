import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { View } from 'react-native';

import { SPEED_MS } from '@/clock';
import { num } from '@/game/format';
import { LEVEL_MAX, PACES, useReduced, useSettings, type Pace } from '@/settings';
import { play } from '@/sound';
import { useGame, useGameState } from '@/store';
import { Btn, Card, ConfirmBtn, Screen, Section, Slider, T, Toggle } from '@/ui/kit';
import { Chips } from '@/ui/News';
import { TopBar } from '@/ui/TopBar';

const PACE: { id: Pace; label: string }[] = [{ id: 'sakin', label: 'Sakin' }, { id: 'dengeli', label: 'Dengeli' }, { id: 'hizli', label: 'Hızlı' }];

export default function SettingsScreen() {
  const s = useGameState();
  const { pace, music, musicLevel, sfx, sfxLevel, haptics, change } = useSettings();
  const reduced = useReduced();
  const reset = useGame((x) => x.reset);
  const startTutorial = useGame((x) => x.startTutorial);
  // Ayarlar açıkken oyun zamanı durur, dönünce eski hızında sürer
  useFocusEffect(
    useCallback(() => {
      const { speed, setSpeed } = useGame.getState();
      setSpeed(0);
      return () => setSpeed(speed);
    }, []),
  );
  return (
    <View style={{ flex: 1 }}>
      <TopBar back="Ayarlar" settings={false} />
      <Screen>
        <Section title="Kayıt">
          <Card>
            <T>Oyununu üç ayrı yuvaya kaydedip istediğin ana dönebilirsin.</T>
            <Btn label="Kaydet ya da yükle" icon="content-save" onPress={() => router.push('/kayit')} />
          </Card>
        </Section>
        <Section title="Oyun temposu">
          <Card>
            <Chips items={PACE} value={pace} onChange={(p) => change({ pace: p })} />
            <T v="small">Normal hızda bir gün {num((SPEED_MS[1] * PACES[pace]) / 1000)} saniye sürer. Hızlı düğmesi iki, çok hızlı düğmesi dört kat hızlandırır.</T>
          </Card>
        </Section>
        <Section title="Ses ve titreşim">
          <Card style={{ gap: 4 }}>
            <Toggle icon="music" label="Müzik" hint="Telefon sessizdeyken çalmaz" value={music} onChange={(v) => change({ music: v })} />
            {music ? <Slider label="Müzik sesi" value={musicLevel} max={LEVEL_MAX} onChange={(v) => change({ musicLevel: v })} /> : null}
            <Toggle icon="volume-high" label="Ses efektleri" value={sfx} onChange={(v) => change({ sfx: v })} />
            {sfx ? <Slider label="Efekt sesi" value={sfxLevel} max={LEVEL_MAX} onChange={(v) => change({ sfxLevel: v })} onDone={() => play('para')} /> : null}
            <Toggle icon="vibrate" label="Titreşim" value={haptics} onChange={(v) => change({ haptics: v })} />
          </Card>
        </Section>
        <Section title="Görünüm">
          <Card style={{ gap: 4 }}>
            <Toggle icon="motion-pause" label="Hareketi azalt" hint="Konfeti ve geçiş animasyonlarını kapatır" value={reduced} onChange={(v) => change({ reduceMotion: v })} />
          </Card>
        </Section>
        <Section title="Öğretici">
          <Card>
            <T>Rehberin seni ilk adımlardan yeniden geçirsin. İlerlemen silinmez.</T>
            <Btn label="Öğreticiyi baştan izle" icon="school" kind="plain" onPress={() => { startTutorial(); router.replace('/'); }} />
          </Card>
        </Section>
        <Section title="Oyun">
          <Card>
            <T v="small">Oyun bu cihaza kendiliğinden kaydedilir. Uygulamadan çıkınca zaman durur.</T>
            <ConfirmBtn label="Baştan başla" confirm={`${s.holdingName} ve otomatik kaydın silinecek. Yuvalardaki kayıtların kalır.`} onPress={reset} />
          </Card>
        </Section>
      </Screen>
    </View>
  );
}
