import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ASSETS, ASSET_IDS } from '@/game/data';
import { COMMISSION } from '@/game/engine';
import { fundValue, unitPrice } from '@/game/fund';
import { pct, price, signedPct, signedTl, tl } from '@/game/format';
import { FIELDS, STOCK_IDS, STOCKS } from '@/game/stocks';
import type { AssetId } from '@/game/types';
import { investmentsValue, positionValue } from '@/game/wealth';
import { useGameState } from '@/store';
import { Art } from '@/ui/art';
import { LineChart } from '@/ui/Chart';
import { change, quoteHist, quoteNow, quoteSign } from '@/ui/change';
import { Card, Row, Section, Sym, T } from '@/ui/kit';
import { Breaking, Chips } from '@/ui/News';
import { C, LIFT, tone } from '@/ui/theme';
import { GuideScreen, TutorialTarget } from '@/ui/Tutorial';

type Tab = 'Borsa' | 'Fon ve tahvil' | 'Kripto' | 'Döviz' | 'Emtia';
const TABS: { id: Tab; label: string }[] = [{ id: 'Borsa', label: 'Hisseler' }, { id: 'Fon ve tahvil', label: 'Fon ve tahvil' }, { id: 'Kripto', label: 'Kripto' }, { id: 'Döviz', label: 'Döviz' }, { id: 'Emtia', label: 'Emtia' }];
const HUE: Record<Tab, string> = { Borsa: C.sign, 'Fon ve tahvil': '#5EC5B4', Kripto: '#B07CD8', Döviz: '#6E93D6', Emtia: '#C98A4A' };

export default function Market() {
  const s = useGameState();
  // Öğretici altını gösterir; onun dışında borsa açılır
  const [tab, setTab] = useState<Tab>(s.tutorial === null ? 'Borsa' : 'Emtia');
  const held = ASSET_IDS.filter((id) => s.positions[id]);
  const total = investmentsValue(s);
  const cost = held.reduce((n, id) => n + (s.positions[id]?.cost ?? 0), 0);
  const today = held.reduce((n, id) => n + positionValue(s, id) * (1 - 1 / (1 + change(quoteHist(s, id), 1))), 0);
  const parts = TABS.map(({ id: g }) => [g, held.filter((id) => ASSETS[id].group === g).reduce((n, id) => n + positionValue(s, id), 0)] as const).filter(([, v]) => v > 0);
  const last = s.news.find((n) => n.moves?.length);
  const week = STOCK_IDS.map((id) => ({ id, ch: change(quoteHist(s, id), 7) })).sort((a, b) => b.ch - a.ch);
  const movers = [...week.slice(0, 3), ...week.slice(-3).reverse()];
  return (
    <GuideScreen>
      {last ? <Breaking n={last} /> : null}
      <Section title="Portföyün">
        <Card>
          {held.length === 0 ? <T>Yatırımın yok. Haberleri izle: bilanço, ihale ve faiz kararları fiyatları oynatır. Hepsini tek yere koyma.</T> : (
            <>
              <Row style={{ justifyContent: 'space-between' }}>
                <View><T v="big">{tl(total)}</T><T v="small">Bugün <T v="small" c={tone(today)}>{signedTl(today)}</T></T></View>
                <View style={{ alignItems: 'flex-end' }}>
                  <T v="num" c={tone(total - cost)}>{signedTl(total - cost)}</T>
                  <T v="small">{signedPct(cost ? total / cost - 1 : 0)}</T>
                </View>
              </Row>
              <Row style={{ height: 10, borderRadius: 5, overflow: 'hidden', gap: 2 }}>{parts.map(([g, v]) => <View key={g} style={{ flex: v, height: 10, backgroundColor: HUE[g] }} />)}</Row>
              <Row style={{ flexWrap: 'wrap', columnGap: 14, rowGap: 2 }}>
                {parts.map(([g, v]) => <Row key={g} style={{ gap: 5 }}><View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: HUE[g] }} /><T v="small">{g} {pct(v / total, 0)}</T></Row>)}
              </Row>
              <View style={{ marginHorizontal: -14, marginBottom: -14 }}>{held.map((id) => <AssetRow key={id} id={id} first={false} />)}</View>
            </>
          )}
        </Card>
      </Section>
      {s.tutorial === null ? <Tools /> : null}
      {s.watch.length ? (
        <Section title="İzlediklerin">
          <Card style={{ padding: 0, gap: 0 }}>{s.watch.map((id, i) => <AssetRow key={id} id={id} first={i === 0} />)}</Card>
        </Section>
      ) : null}
      <Section title="Haftanın hareketlileri">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -14 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 14, paddingBottom: 8 }}>
          {movers.map(({ id, ch }) => (
            <Pressable key={id} accessibilityRole="button" onPress={() => router.push(`/varlik/${id}`)} style={({ pressed }) => [st.mover, { borderBottomColor: tone(ch) }, pressed && { backgroundColor: C.soft }]}>
              <Art name={`varlik-${id}`} fallback={ASSETS[id].icon} size={52} />
              <T v="small" c={C.ink} numberOfLines={1}>{ASSETS[id].name}</T>
              <T v="num" c={tone(ch)}>{signedPct(ch)}</T>
            </Pressable>
          ))}
        </ScrollView>
      </Section>
      <Section title="Yatırım yap" aside="Son 30 gün">
        <Chips items={TABS} value={tab} onChange={setTab} />
        {tab === 'Borsa' ? FIELDS.map((f) => (
          <Card key={f} style={{ padding: 0, gap: 0 }}>
            <T v="label" c={C.petrol} style={{ paddingHorizontal: 12, paddingTop: 10, paddingBottom: 2 }}>{f}</T>
            {STOCK_IDS.filter((id) => STOCKS[id].field === f).map((id, i) => <AssetRow key={id} id={id} first={i === 0} />)}
          </Card>
        )) : (
          <>
          {tab === 'Kripto' ? <T>Küçük coinler bir günde on katına çıkabilir, bir gecede %95 düşebilir. Hiçbiri yok olmaz: dibe çakılan coin günün birinde ansızın dirilebilir. Büyük parayla alıp satan fiyatı kendisi oynatır.</T> : null}
          <Card style={{ padding: 0, gap: 0 }}>{ASSET_IDS.filter((id) => ASSETS[id].group === tab).map((id, i) => <AssetRow key={id} id={id} first={i === 0} />)}</Card>
          </>
        )}
      </Section>
      <T v="small">Alım satım komisyonu {pct(COMMISSION)}, küçük coinlerde {pct(0.015)}. Bugün alınan yatırım ertesi gün satılabilir. Fiyatlar oyuna özel bir ekonomi modelinden gelir, gerçek piyasa verisi değildir; şirketler hayalîdir.</T>
    </GuideScreen>
  );
}

/** Yatırım araçlarına kısa yollar */
function Tools() {
  const s = useGameState();
  const tips = s.desk.tips.filter((t) => t.result === undefined).length;
  const orders = s.limits.length + s.plans.length + ASSET_IDS.filter((id) => { const p = s.positions[id]; return p && (p.stop || p.take || p.trail); }).length;
  const items: { to: Href; icon: string; title: string; sub: string }[] = [
    { to: '/masa', icon: 'account-tie', title: 'Yatırım masası', sub: s.desk.level ? `${tips} açık rapor` : 'Risk danışmanın' },
    { to: '/fon', icon: 'briefcase-account-outline', title: 'Fon grubu', sub: s.fund ? `${tl(fundValue(s))}, ${signedPct(unitPrice(s) - 1)}` : 'Paranı ekip işletsin' },
    { to: '/emirler', icon: 'clipboard-clock-outline', title: 'Emirler', sub: orders ? `${orders} emir bekliyor` : 'Otomatik al ve sat' },
    { to: '/vadeli', icon: 'swap-vertical-bold', title: 'Vadeli işlem', sub: s.futures.length ? `${s.futures.length} açık pozisyon` : 'Düşüşten de kazan' },
    { to: '/coin', icon: 'rocket-launch-outline', title: s.coin?.name ?? 'Kendi coinin', sub: s.coin ? `Güven ${Math.round(s.coin.trust)}, ilgi ${Math.round(s.coin.hype)}` : 'Kripto paranı çıkar' },
  ];
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {items.map((x) => (
        <Pressable key={x.title} accessibilityRole="button" onPress={() => router.push(x.to)} style={({ pressed }) => [st.tool, pressed && { backgroundColor: C.soft }]}>
          <Sym name={x.icon} size={26} color={C.petrol} />
          <View style={{ flex: 1 }}>
            <T v="label" numberOfLines={1}>{x.title}</T>
            <T v="small" numberOfLines={2} style={{ lineHeight: 16 }}>{x.sub}</T>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

function AssetRow({ id, first }: { id: AssetId; first: boolean }) {
  const s = useGameState();
  const a = ASSETS[id];
  const hist = quoteHist(s, id).slice(-31);
  const ch = change(hist, 30);
  const own = positionValue(s, id);
  return (
    <TutorialTarget id={`varlik-${id}`} radius={6} inset={0}>
      <Pressable accessibilityRole="button" onPress={() => router.push(`/varlik/${id}`)} style={({ pressed }) => [st.row, !first && st.line, pressed && { backgroundColor: C.soft }]}>
        <Art name={`varlik-${id}`} fallback={a.icon} size={46} />
        <View style={{ flex: 1 }}>
          <T v="label" numberOfLines={3} style={{ lineHeight: 18 }}>{a.name}</T>
          <T v="small" numberOfLines={1}>{own > 0 ? `Elinde ${tl(own)}` : a.quoteUnit}</T>
        </View>
        <View style={{ width: 56 }}><LineChart data={hist} height={30} color={tone(ch)} label={`${a.name} son 30 gün`} /></View>
        <View style={{ width: 88, alignItems: 'flex-end' }}>
          <T v="num">{quoteSign(id)}{price(quoteNow(s, id))}</T>
          <T v="small" c={tone(ch)}>{signedPct(ch)}</T>
        </View>
      </Pressable>
    </TutorialTarget>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 7, minHeight: 62 },
  line: { borderTopWidth: 1, borderTopColor: C.line },
  tool: { flexBasis: '47%', flexGrow: 1, minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, backgroundColor: C.card, boxShadow: LIFT },
  mover: { width: 122, padding: 10, gap: 2, borderRadius: 12, backgroundColor: C.card, alignItems: 'center', borderBottomWidth: 4, boxShadow: LIFT },
});
