import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { SECTORS, SECTOR_IDS } from '@/game/data';
import { openFirm } from '@/game/engine';
import { sectorDemand, setupCost } from '@/game/firm';
import { tl } from '@/game/format';
import type { SectorId } from '@/game/types';
import { useGame, useGameState } from '@/store';
import { Btn, Row, T } from '@/ui/kit';
import { Scene } from '@/ui/Scene';
import { SCENES } from '@/ui/sceneArt';
import { TopBar } from '@/ui/TopBar';
import { C, F } from '@/ui/theme';
import { GuideScreen, ScrollHere, TutorialTarget } from '@/ui/Tutorial';

const RISK = { Düşük: C.up, Orta: '#8A5B00', Yüksek: C.down };
const demandText = (d: number) => (d > 1.08 ? 'Talep canlı' : d < 0.92 ? 'Talep zayıf' : 'Talep normal');

export default function NewFirm() {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const [open, setOpen] = useState<SectorId | null>(null);
  const [name, setName] = useState('');
  const list = SECTOR_IDS.filter((id) => !s.firms.some((f) => f.sector === id));
  return (
    <View style={{ flex: 1 }}>
      <TopBar back="Sektör seç" />
      <GuideScreen>
        <TutorialTarget id="sektor-listesi" style={{ gap: 10 }}>
          {list.map((id) => {
            const S = SECTORS[id];
            const cost = setupCost(id, 0, s.macro.cpi);
            const on = open === id;
            return (
              <View key={id} style={[st.item, { borderLeftColor: S.color }]}>
                <Pressable accessibilityRole="button" accessibilityState={{ expanded: on }} onPress={() => { setOpen(on ? null : id); setName(''); }}>
                  <Row style={{ gap: 12, padding: 12 }}>
                    <Image source={SCENES[id][0][1]} contentFit="cover" style={st.thumb} />
                    <View style={{ flex: 1 }}>
                      <T v="title">{S.name}</T>
                      <T v="small">{S.tagline}</T>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <T v="num">{tl(cost)}</T>
                      <T v="small" c={RISK[S.risk]}>{S.risk} risk</T>
                    </View>
                  </Row>
                </Pressable>
                {on ? (
                  <View style={{ paddingBottom: 12 }}>
                    <ScrollHere />
                    <Scene sector={id} stage={0} name={name.trim() || S.stages[0]} running exporting={false} />
                    <View style={{ paddingHorizontal: 12, paddingTop: 12, gap: 12 }}>
                      <TextInput accessibilityLabel="İşletmenin adı" value={name} onChangeText={setName} maxLength={22} placeholder="İşletmenin adı" placeholderTextColor={C.muted} style={st.input} />
                      <Btn label={s.cash >= cost ? `${tl(cost)} ile aç` : `${tl(cost - s.cash)} eksik`} disabled={s.cash < cost} onPress={() => { if (act((g) => openFirm(g, id, name))) router.back(); }} />
                      <T>{S.note} {demandText(sectorDemand(s, id))}.</T>
                      <T v="small">Yol haritası: {S.stages.join(' → ')}</T>
                    </View>
                  </View>
                ) : null}
              </View>
            );
          })}
        </TutorialTarget>
        {s.tutorial === null ? <Btn label="Ya da internet sitesi kur" icon="web" kind="plain" onPress={() => router.push('/siteler')} /> : null}
      </GuideScreen>
    </View>
  );
}

const st = StyleSheet.create({
  item: { backgroundColor: C.card, borderRadius: 10, borderLeftWidth: 6, overflow: 'hidden' },
  thumb: { width: 76, height: 64, borderRadius: 10 },
  input: { height: 48, borderRadius: 8, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.soft, paddingHorizontal: 12, fontFamily: F.medium, fontSize: 16, color: C.ink },
});
