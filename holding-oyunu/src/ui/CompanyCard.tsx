import { View } from 'react-native';

import { companyFacts, inDays, storyLabel } from '@/game/companies';
import { num, pct, price, signedPct, tl } from '@/game/format';
import { STOCKS, type StockId } from '@/game/stocks';
import { useGameState } from '@/store';

import { ProfitBars } from './Chart';
import { Card, Row, Section, Sym, T } from './kit';
import { C, tone } from './theme';

/** Borsadaki şirketin künyesi, bilançoları ve sonucu beklenen işleri */
export function CompanyCard({ id }: { id: StockId }) {
  const s = useGameState();
  const c = companyFacts(s, id);
  const x = STOCKS[id];
  const last = c.q[c.q.length - 1];
  const gap = last ? (last.profit - last.expected) / Math.max(1e-9, Math.abs(last.expected)) : 0;
  const target = c.view && s.day - c.view.day < 180 ? c.view.target : null;
  const facts: [string, string][] = [
    ['Sektör', x.field],
    ['Piyasa değeri', tl(c.value)],
    ['Fiyat / kazanç', c.pe ? num(c.pe, 1) : 'Kâr yok'],
    ['Temettü verimi', x.yield ? pct(x.yield) : 'Dağıtmıyor'],
    ['Sonraki bilanço', inDays(c.next)],
    ['Analist hedefi', target ? `₺${price(target)}` : 'Rapor yok'],
  ];
  return (
    <>
      {c.stories.length ? (
        <Section title="Sonucu beklenen">
          <Card>
            {c.stories.map((y) => (
              <View key={y.id} style={{ gap: 8 }}>
                <Row style={{ gap: 10 }}><Sym name="timer-sand" size={22} color={C.petrol} /><T v="label" style={{ flex: 1 }}>{storyLabel(y)}</T></Row>
                <T v="small">{s.day - y.from} gündür bekleniyor. Sonuç iyi de çıkabilir, kötü de; fiyat o gün sert oynar.</T>
              </View>
            ))}
          </Card>
        </Section>
      ) : null}
      <Section title="Şirket">
        <Card>
          <T>{x.about}</T>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 10 }}>
            {facts.map(([k, v]) => <View key={k} style={{ width: '50%', paddingRight: 8 }}><T v="small">{k}</T><T v="num">{v}</T></View>)}
          </View>
        </Card>
      </Section>
      {last ? (
        <Section title="Çeyrek kârları">
          <Card>
            <Row style={{ justifyContent: 'space-between', gap: 10 }}>
              <View><T v="small">Son çeyrek</T><T v="num" style={{ fontSize: 22 }} c={last.profit < 0 ? C.down : undefined}>{tl(last.profit * 1e9)}</T></View>
              <View style={{ alignItems: 'flex-end' }}><T v="small">Beklentiye göre</T><T v="num" c={tone(gap)}>{signedPct(gap, 0)}</T></View>
            </Row>
            <ProfitBars data={c.q.map((q) => q.profit)} height={86} label={`Son ${c.q.length} çeyreğin kârı`} />
            <T v="small">Son çeyrek satışı {tl(last.revenue * 1e9)}.</T>
          </Card>
        </Section>
      ) : null}
    </>
  );
}
