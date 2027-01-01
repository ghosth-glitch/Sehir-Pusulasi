import { View } from 'react-native';

import { firmValue } from '@/game/firm';
import { date, num, pct, signedTl, tl, usd } from '@/game/format';
import { financeValue } from '@/game/finance';
import { sitesValue } from '@/game/sites';
import { groupValue } from '@/game/group';
import { luxuryValue } from '@/game/people';
import { nationsValue } from '@/game/nations';
import { tradesValue, netWorthUsd, termsValue } from '@/game/wealth';
import { useGameState } from '@/store';
import { LineChart, ProfitBars } from '@/ui/Chart';
import { Card, Row, Screen, Section, T } from '@/ui/kit';
import { TopBar } from '@/ui/TopBar';
import { C, tone } from '@/ui/theme';

export default function Stats() {
  const s = useGameState();
  const x = s.stats;
  const worth = netWorthUsd(s);
  const assets: [string, number][] = [
    ...s.firms.map((f): [string, number] => [f.name, firmValue(s, f) * f.ownership]),
    ['Yatırımlar', tradesValue(s)],
    ['Grup şirketleri', groupValue(s)],
    ['İnternet siteleri', sitesValue(s)],
    ['Finans şirketi', financeValue(s)],
    ['Devlet kredileri', nationsValue(s)],
    ['Kasa ve mevduat', Math.max(0, s.cash) + s.deposit + termsValue(s)],
    ['Prestij varlıkları', luxuryValue(s)],
  ];
  const parts = assets.filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const total = parts.reduce((n, [, v]) => n + v, 0);
  const totals: [string, string, string?][] = [
    ['Toplam ciro', tl(x.revenue)],
    ['Yurt dışı geliri', tl(x.exportRevenue)],
    ['Vergi öncesi kâr', signedTl(x.profit), tone(x.profit)],
    ['Ödenen vergi', tl(x.tax)],
    ['Ödenen faiz', tl(x.interest)],
    ['Yatırım satış kârı', signedTl(x.tradeProfit), tone(x.tradeProfit)],
    ['Satış işlemi', num(x.trades)],
    ['Verilen karar', num(x.decisions)],
    ['En yüksek servet', usd(Math.max(x.peakUsd, worth))],
  ];
  return (
    <View style={{ flex: 1 }}>
      <TopBar back="İstatistikler" />
      <Screen>
        <Section title="Servetin" aside={date(s.day)}>
          <Card>
            <T v="big">{usd(worth)}</T>
            {s.worthHist.length > 1
              ? <LineChart data={[...s.worthHist, worth]} height={170} color={C.petrol} label="Net servetin aylık seyri" />
              : <T v="small">Grafik ikinci ayın sonunda çizilmeye başlar.</T>}
            {s.worthHist.length > 1 ? <T v="small">Dolar cinsinden, son {s.worthHist.length} ay</T> : null}
          </Card>
        </Section>
        {total > 0 ? (
          <Section title="Servetin nerede?" aside="Borç hariç">
            <Card style={{ gap: 10 }}>
              {parts.map(([k, v]) => (
                <View key={k} style={{ gap: 3 }}>
                  <Row style={{ justifyContent: 'space-between', gap: 8 }}>
                    <T numberOfLines={1} style={{ flexShrink: 1 }}>{k}</T>
                    <T v="num" style={{ fontSize: 16 }}>{tl(v)} · {pct(v / total, 0)}</T>
                  </Row>
                  <View style={{ height: 6, borderRadius: 3, backgroundColor: C.soft }}><View style={{ height: 6, borderRadius: 3, width: `${Math.max(1, (v / total) * 100)}%`, backgroundColor: C.petrol }} /></View>
                </View>
              ))}
            </Card>
          </Section>
        ) : null}
        {s.ledger.length > 1 ? (
          <Section title="Aylık kâr" aside={`Son ${s.ledger.length} ay`}>
            <Card><ProfitBars data={s.ledger.map((m) => m.profit)} height={110} label="Aylık kâr ve zarar grafiği" /></Card>
          </Section>
        ) : null}
        <Section title="Baştan bugüne">
          <Card style={{ gap: 8 }}>
            {totals.map(([k, v, c]) => <Row key={k} style={{ justifyContent: 'space-between', gap: 8 }}><T>{k}</T><T v="num" c={c}>{v}</T></Row>)}
          </Card>
        </Section>
      </Screen>
    </View>
  );
}
