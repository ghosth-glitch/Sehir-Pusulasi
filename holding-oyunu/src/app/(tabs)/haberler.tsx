import { View } from 'react-native';

import { REGIMES } from '@/game/data';
import { shippingIndex } from '@/game/firm';
import { date, num, pct, signedPct } from '@/game/format';
import type { NewsItem } from '@/game/types';
import { useGameState } from '@/store';
import { Art } from '@/ui/art';
import { change } from '@/ui/change';
import { Card, Row, Section, T } from '@/ui/kit';
import { C } from '@/ui/theme';
import { newsArt } from '@/ui/newsArt';
import { GuideScreen } from '@/ui/Tutorial';

const KIND: Record<NewsItem['kind'], string> = { ekonomi: 'Ekonomi', piyasa: 'Dünya', soylenti: 'Söylenti', sirket: 'Şirketin', zirve: 'Zirve', rakip: 'Rakip' };
const TONE = { iyi: C.up, kotu: C.down, notr: C.sign };

export default function News() {
  const s = useGameState();
  const fx = change(s.macro.fxHist, 30);
  const facts: [string, string][] = [
    ['Ekonomi', REGIMES[s.macro.regime].label],
    ['Enflasyon', pct(s.macro.inflation)],
    ['Faiz', pct(s.macro.rate)],
    ['Dolar', `₺${num(s.macro.fx, 2)} (${signedPct(fx)})`],
    ['Petrol', `$${num(s.assets.petrol.price, 1)}`],
    ['Navlun', `%${num(shippingIndex(s) * 100)}`],
  ];
  return (
    <GuideScreen>
      <Section title="Göstergeler">
        <Card style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 0, rowGap: 12 }}>
          {facts.map(([k, v]) => <View key={k} style={{ width: '50%', paddingRight: 8 }}><T v="small">{k}</T><T v="num" style={{ fontSize: 20 }}>{v}</T></View>)}
        </Card>
      </Section>
      <Section title="Haber akışı">
        <Card style={{ gap: 0, paddingVertical: 2 }}>
          {s.news.map((n, i) => (
            <Row key={n.id} style={{ gap: 12, alignItems: 'flex-start', paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
              <View style={{ width: 64, height: 64, borderRadius: 10, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: C.soft, borderBottomWidth: 4, borderBottomColor: TONE[n.tone] }}><Art name={newsArt(n)} size={60} still={i > 0} /></View>
              <View style={{ flex: 1, gap: 2 }}>
                <T v="small">{KIND[n.kind]} · {date(n.day)}</T>
                <T v="label" style={n.kind === 'soylenti' ? { fontStyle: 'italic' } : undefined}>{n.title}</T>
                <T v="small">{n.body}</T>
              </View>
            </Row>
          ))}
        </Card>
      </Section>
    </GuideScreen>
  );
}
