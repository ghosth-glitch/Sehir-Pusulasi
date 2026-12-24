import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ASSETS } from '@/game/data';
import { priceTry } from '@/game/economy';
import { buyAsset, sellAsset } from '@/game/engine';
import { num, price, signedPct, signedTl, tl } from '@/game/format';
import { isStock } from '@/game/stocks';
import type { AssetId } from '@/game/types';
import { positionValue } from '@/game/wealth';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { LineChart } from '@/ui/Chart';
import { CompanyCard } from '@/ui/CompanyCard';
import { change, quoteHist, quoteNow, quoteSign } from '@/ui/change';
import { AmountPicker, Btn, Card, Row, Section, T } from '@/ui/kit';
import { NewsRow } from '@/ui/News';
import { TopBar } from '@/ui/TopBar';
import { C, tone } from '@/ui/theme';
import { GuideScreen, TutorialTarget } from '@/ui/Tutorial';

const RANGES = [{ d: 30, label: '1 ay' }, { d: 90, label: '3 ay' }, { d: 179, label: '6 ay' }];

export default function AssetScreen() {
  const { id: raw } = useLocalSearchParams<{ id: string }>();
  const s = useGameState();
  const act = useGame((x) => x.act);
  const [days, setDays] = useState(90);
  if (!raw || !(raw in ASSETS)) return <Redirect href="/piyasa" />;
  const id = raw as AssetId;
  const a = ASSETS[id];
  const dead = s.assets[id].delistedUntil !== null;
  const hist = quoteHist(s, id).slice(-(days + 1));
  const ch = change(hist, days);
  const pos = s.positions[id];
  const value = positionValue(s, id);
  const news = s.news.filter((n) => n.moves?.some((m) => m.id === id)).slice(0, 6);
  return (
    <View style={{ flex: 1 }}>
      <TopBar back={a.name} />
      <GuideScreen>
        <Card>
          <Row style={{ justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <Art name={`varlik-${id}`} fallback={a.icon} size={72} />
            <View style={{ flex: 1 }}>
              <T v="big">{dead ? 'İşlem görmüyor' : `${quoteSign(id)}${price(quoteNow(s, id))}`}</T>
              <T v="small">{a.quoteUnit}{dead || a.quoteUnit === a.unit && a.currency === 'TRY' || id === 'usd' ? '' : ` · 1 ${a.unit} ₺${price(priceTry(s, id))}`}</T>
            </View>
            {dead ? null : <T v="num" c={tone(ch)}>{signedPct(ch)}</T>}
          </Row>
          <LineChart data={hist} height={170} color={tone(ch)} label={`${a.name} fiyat grafiği`} />
          <Row style={{ gap: 6 }}>
            {RANGES.map((r) => (
              <Pressable key={r.d} accessibilityRole="button" accessibilityState={{ selected: days === r.d }} onPress={() => setDays(r.d)} style={{ flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 8, backgroundColor: days === r.d ? C.petrol : C.soft }}>
                <T v="label" c={days === r.d ? '#fff' : C.petrol}>{r.label}</T>
              </Pressable>
            ))}
          </Row>
          <T>{a.note}</T>
        </Card>

        {pos ? (
          <Section title="Elindeki">
            <Card>
              <Row style={{ justifyContent: 'space-between' }}>
                <View>
                  <T v="num" style={{ fontSize: 22 }}>{tl(value)}</T>
                  <T v="small">{num(pos.qty, pos.qty < 100 ? 3 : 0)} {a.unit}, maliyet {tl(pos.cost)}</T>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <T v="num" c={tone(value - pos.cost)}>{signedTl(value - pos.cost)}</T>
                  <T v="small">{signedPct(value / pos.cost - 1)}</T>
                </View>
              </Row>
              <Row style={{ gap: 8 }}>
                {[0.25, 0.5, 1].map((p) => <Btn key={p} kind="plain" small style={{ flex: 1 }} label={p === 1 ? 'Hepsini sat' : `%${p * 100} sat`} onPress={() => act((g) => sellAsset(g, id, p))} />)}
              </Row>
            </Card>
          </Section>
        ) : null}

        {dead ? null : (
          <Section title="Satın al" aside={`Kasada ${tl(s.cash)}`}>
            <TutorialTarget id="satin-al"><Card><AmountPicker max={s.cash} actions={[{ label: 'Al', onPress: (x) => act((g) => buyAsset(g, id, x)) }]} /></Card></TutorialTarget>
          </Section>
        )}
        {isStock(id) && !dead ? <CompanyCard id={id} /> : null}
        {news.length ? (
          <Section title={`${a.name} haberleri`}>
            <Card style={{ gap: 0, paddingVertical: 2 }}>{news.map((n, i) => <NewsRow key={n.id} n={n} first={i === 0} />)}</Card>
          </Section>
        ) : null}
      </GuideScreen>
    </View>
  );
}
