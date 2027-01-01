import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ASSETS } from '@/game/data';
import { pct, price, signedPct, signedTl, tl } from '@/game/format';
import { carry, closeFuture, futureMove, futureValue, FUTURE_IDS, LEVERS, liquidAt, MARGIN_CAP, marginUsed, openFuture } from '@/game/futures';
import type { AssetId } from '@/game/types';
import { netWorth } from '@/game/wealth';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { LineChart } from '@/ui/Chart';
import { change, quoteHist, quoteSign } from '@/ui/change';
import { AmountPicker, Btn, Card, Row, Screen, Section, T } from '@/ui/kit';
import { Chips } from '@/ui/News';
import { TopBar } from '@/ui/TopBar';
import { C, tone } from '@/ui/theme';

const STOPS = [{ id: '0', label: 'Kapalı' }, { id: '0.2', label: '−%20' }, { id: '0.4', label: '−%40' }, { id: '0.6', label: '−%60' }];
const TAKES = [{ id: '0', label: 'Kapalı' }, { id: '0.3', label: '+%30' }, { id: '0.6', label: '+%60' }, { id: '1.5', label: '+%150' }];

export default function FuturesScreen() {
  const { id: raw } = useLocalSearchParams<{ id?: string }>();
  const s = useGameState();
  const act = useGame((x) => x.act);
  const [id, setId] = useState<AssetId>(FUTURE_IDS.find((x) => x === raw) ?? 'altin');
  const [dir, setDir] = useState<'1' | '-1'>('1');
  const [lev, setLev] = useState('2');
  const [stop, setStop] = useState('0');
  const [take, setTake] = useState('0');
  const now = s.assets[id].price;
  const d = Number(dir) as 1 | -1;
  const L = Number(lev);
  const worth = netWorth(s);
  const room = Math.max(0, Math.min(s.cash, worth * MARGIN_CAP - marginUsed(s)));
  const hist = quoteHist(s, id).slice(-91);
  return (
    <View style={{ flex: 1 }}>
      <TopBar back="Vadeli işlem" />
      <Screen>
        {s.futures.length ? (
          <Section title="Açık pozisyonlar">
            {s.futures.map((f) => {
              const v = futureValue(s, f);
              const gain = v - f.margin;
              return (
                <Card key={f.id}>
                  <Row style={{ gap: 10 }}>
                    <Art name={`varlik-${f.asset}`} fallback={ASSETS[f.asset].icon} size={44} />
                    <View style={{ flex: 1 }}><T v="label">{ASSETS[f.asset].name} {f.dir > 0 ? 'yükselir' : 'düşer'}, {f.lev} kat</T><T v="small">{quoteSign(f.asset)}{price(f.open)} fiyatından. Fiyat {signedPct(futureMove(s, f) * f.dir)}</T></View>
                    <View style={{ alignItems: 'flex-end' }}><T v="num" c={tone(gain)}>{signedTl(gain)}</T><T v="small">{signedPct(gain / f.margin, 0)}</T></View>
                  </Row>
                  <T v="small">Teminat {tl(f.margin)}. Fiyat {quoteSign(f.asset)}{price(Math.max(0, liquidAt(f)))} olursa teminat tükenir.{f.stop ? ` Zarar kes ${pct(f.stop, 0)}.` : ''}{f.take ? ` Kâr al ${pct(f.take, 0)}.` : ''}</T>
                  <Btn small kind="plain" label={`Kapat: ${tl(v)}`} onPress={() => void act((g) => closeFuture(g, f.id))} />
                </Card>
              );
            })}
          </Section>
        ) : null}
        <Section title="Yeni pozisyon">
          <Card>
            <Chips items={FUTURE_IDS.map((x) => ({ id: x, label: ASSETS[x].name }))} value={id} onChange={setId} />
            <Row style={{ justifyContent: 'space-between' }}><T v="big">{quoteSign(id)}{price(now)}</T><T v="num" c={tone(change(hist, 90))}>{signedPct(change(hist, 90))}</T></Row>
            <LineChart data={hist} height={110} color={tone(change(hist, 90))} label={`${ASSETS[id].name} son 90 gün`} />
            <T v="label">Fiyat ne yapacak?</T>
            <Chips items={[{ id: '1', label: 'Yükselir' }, { id: '-1', label: 'Düşer' }]} value={dir} onChange={setDir} />
            <T v="label">Kaldıraç</T>
            <Chips items={LEVERS.map((x) => ({ id: String(x), label: `${x} kat` }))} value={lev} onChange={setLev} />
            <T v="small">Fiyat {d > 0 ? 'yükselirse' : 'düşerse'} her %1 sana %{L} kazandırır; ters giderse aynı hızla kaybettirir. Fiyat yaklaşık {pct(0.85 / L, 0)} ters giderse teminatın biter. Yıllık taşıma bedeli {pct(carry(s, { asset: id, dir: d }) * L, 0)}.</T>
            <T v="label">Zarar kes (teminata göre)</T>
            <Chips items={STOPS} value={stop} onChange={setStop} />
            <T v="label">Kâr al</T>
            <Chips items={TAKES} value={take} onChange={setTake} />
            <T v="label">Teminat</T>
            <AmountPicker max={room} note={(x) => <T v="small" c={C.ink}>{tl(x)} teminatla {tl(x * L)} büyüklüğünde pozisyon.</T>} actions={[{ label: 'Pozisyon aç', onPress: (x) => act((g) => openFuture(g, id, d, L, x, netWorth(g), Number(stop) || undefined, Number(take) || undefined)) }]} />
            <T v="small">En çok teminatın kadar kaybedersin. Toplam teminat servetinin {pct(MARGIN_CAP, 0)}’ini geçemez; bugün en çok {tl(room)} koyabilirsin.</T>
          </Card>
        </Section>
      </Screen>
    </View>
  );
}
