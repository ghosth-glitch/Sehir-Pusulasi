import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ASSETS, ASSET_IDS } from '@/game/data';
import { pct, price, signedPct, signedTl, tl } from '@/game/format';
import type { AssetId } from '@/game/types';
import { investmentsValue, positionValue } from '@/game/wealth';
import { useGameState } from '@/store';
import { Art } from '@/ui/art';
import { LineChart } from '@/ui/Chart';
import { change, quoteHist, quoteNow, quoteSign } from '@/ui/change';
import { Card, Row, Section, T } from '@/ui/kit';
import { C, tone } from '@/ui/theme';
import { GuideScreen, TutorialTarget } from '@/ui/Tutorial';

const GROUPS = ['Emtia', 'Döviz ve kripto', 'Borsa'] as const;

export default function Market() {
  const s = useGameState();
  const held = ASSET_IDS.filter((id) => s.positions[id]);
  const total = investmentsValue(s);
  const cost = held.reduce((n, id) => n + (s.positions[id]?.cost ?? 0), 0);
  return (
    <GuideScreen>
      <Section title="Portföyün">
        <Card>
          {held.length === 0 ? <T>Yatırımın yok. Krizde altın, büyümede hisse öne çıkar; ama kimse yarını bilemez.</T> : (
            <Row style={{ justifyContent: 'space-between' }}>
              <T v="big">{tl(total)}</T>
              <View style={{ alignItems: 'flex-end' }}>
                <T v="num" c={tone(total - cost)}>{signedTl(total - cost)}</T>
                <T v="small">{signedPct(cost ? total / cost - 1 : 0)}</T>
              </View>
            </Row>
          )}
        </Card>
      </Section>
      {GROUPS.map((g) => (
        <Section key={g} title={g} aside="Son 30 gün">
          <Card style={{ padding: 0, gap: 0 }}>
            {ASSET_IDS.filter((id) => ASSETS[id].group === g).map((id, i) => <AssetRow key={id} id={id} first={i === 0} />)}
          </Card>
        </Section>
      ))}
      <T v="small">Alım satım komisyonu {pct(0.004)}. Fiyatlar oyuna özel bir ekonomi modelinden gelir, gerçek piyasa verisi değildir; şirketler hayalîdir.</T>
    </GuideScreen>
  );
}

function AssetRow({ id, first }: { id: AssetId; first: boolean }) {
  const s = useGameState();
  const a = ASSETS[id];
  const dead = s.assets[id].delistedUntil !== null;
  const hist = quoteHist(s, id).slice(-31);
  const ch = change(hist, 30);
  const own = positionValue(s, id);
  return (
    <TutorialTarget id={`varlik-${id}`} radius={6} inset={0}>
      <Pressable accessibilityRole="button" onPress={() => router.push(`/varlik/${id}`)} style={({ pressed }) => [st.row, !first && st.line, pressed && { backgroundColor: C.soft }]}>
        <Art name={`varlik-${id}`} fallback={a.icon} size={46} />
        <View style={{ flex: 1 }}>
          <T v="label" numberOfLines={1}>{a.name}</T>
          <T v="small" numberOfLines={1}>{own > 0 ? `Elinde ${tl(own)}` : a.quoteUnit}</T>
        </View>
        <View style={{ width: 62 }}>{dead ? null : <LineChart data={hist} height={30} color={tone(ch)} label={`${a.name} son 30 gün`} />}</View>
        <View style={{ width: 92, alignItems: 'flex-end' }}>
          <T v="num">{dead ? '—' : `${quoteSign(id)}${price(quoteNow(s, id))}`}</T>
          <T v="small" c={dead ? C.down : tone(ch)}>{dead ? 'Battı' : signedPct(ch)}</T>
        </View>
      </Pressable>
    </TutorialTarget>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 7, minHeight: 62 },
  line: { borderTopWidth: 1, borderTopColor: C.line },
});
