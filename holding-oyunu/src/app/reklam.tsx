import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { compact, date, tl } from '@/game/format';
import type { GameState, Site } from '@/game/types';
import { adCost, adCrowd, AD_REST, AD_SWING, adWait, runWorldAd, WORLD_ADS, type AdTarget } from '@/game/worldAd';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { Btn, Card, Meter, Row, Screen, Section, T } from '@/ui/kit';
import { Chips } from '@/ui/News';
import { TopBar } from '@/ui/TopBar';
import { C } from '@/ui/theme';

const TARGETS: { id: AdTarget; label: string }[] = [{ id: 'hepsi', label: 'Hepsi' }, { id: 'site', label: 'Siteler' }, { id: 'isletme', label: 'İşletmeler' }];
const about = (x: Site, tier: number) => {
  const [low, high] = [adCrowd(x, tier, 1 - AD_SWING), adCrowd(x, tier, 1 + AD_SWING)];
  return high < 1 ? 'herkes zaten burada' : low === high ? `+${compact(low)}` : `+${compact(low)} – ${compact(high)}`;
};

export default function WorldAdScreen() {
  const s: GameState = useGameState();
  const act = useGame((x) => x.act);
  const { hedef } = useLocalSearchParams<{ hedef?: AdTarget }>();
  const [picked, setPicked] = useState<AdTarget>(hedef ?? 'hepsi');
  // Yalnız tek tür işi olana seçim sorulmaz
  const target: AdTarget = !s.sites.length ? 'isletme' : !s.firms.length ? 'site' : picked;
  const wait = adWait(s);
  const last = s.worldAd;
  return (
    <View style={{ flex: 1 }}>
      <TopBar back="Dünya reklamı" />
      <Screen>
        <Card>
          <Row style={{ gap: 12 }}>
            <Art name="olay-site_dunya" size={120} fallback="earth" />
            <View style={{ flex: 1 }}><T v="title">Yılda bir kez, bütün dünya seni görür</T><T>Kitle bir günde gelir. İçeriği beğenen kalır, beğenmeyen birkaç ayda gider.</T></View>
          </Row>
          {wait > 0 ? <Row><Meter label={`Yeniden hazır olmasına ${wait} gün var`} value={((AD_REST - wait) / AD_REST) * 100} color={C.petrol} /></Row> : null}
          {last ? <T v="small">Son reklam: {WORLD_ADS[last.tier]?.name}, {date(last.day)}{last.users >= 1 ? `, sitelere ${compact(last.users)} kişi getirdi` : ''}.</T> : null}
        </Card>
        {!s.sites.length && !s.firms.length ? <Card><T>Önce bir işletme aç ya da site kur; reklamını yapacağın bir iş gerek.</T></Card> : (
          <>
            {s.sites.length && s.firms.length ? <Section title="Neyin reklamı?"><Chips items={TARGETS} value={target} onChange={setPicked} /></Section> : null}
            <Section title="Yayın paketi">
              {WORLD_ADS.map((a, i) => {
                const cost = adCost(s, i, target);
                return (
                  <Card key={a.name}>
                    <View><T v="title">{a.name}</T><T v="small">{a.note}</T></View>
                    {target === 'isletme' ? null : s.sites.map((x) => <Row key={x.id} style={{ justifyContent: 'space-between', gap: 8 }}><T style={{ flexShrink: 1 }}>{x.name}</T><T v="label" c={adCrowd(x, i) < 1 ? C.muted : C.up}>{about(x, i)}</T></Row>)}
                    {target === 'site' ? null : <Row style={{ justifyContent: 'space-between', gap: 8 }}><T style={{ flexShrink: 1 }}>{s.firms.length} işletmede talep, {a.days} gün</T><T v="label" c={C.up}>+%{Math.round((a.demand - 1) * 100)}</T></Row>}
                    <Btn icon="bullhorn" label={`Yayına ver · ${tl(cost)}`} disabled={wait > 0 || s.cash < cost} onPress={() => void act((g) => runWorldAd(g, i, target))} />
                    {wait === 0 && s.cash < cost ? <T v="small" c={C.down}>Kasan yetmiyor.</T> : null}
                  </Card>
                );
              })}
            </Section>
            <T v="small">{target === 'isletme' ? 'İşletmelerin kapasitesi doluysa fazla talep satışa dönmez; önce kapasiteye bak.' : 'Sunucu yetmezse aynı gün büyük pakete geçilir. Bir siteyi dünyada en çok 4,29 milyar kişi kullanabilir.'}</T>
          </>
        )}
      </Screen>
    </View>
  );
}
