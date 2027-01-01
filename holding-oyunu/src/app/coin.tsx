import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { adCoin, adCost, burnCoin, closeCoin, closeUsd, coinPrice, COIN_MIN_USD, launchCoin, launchCost, listCoin, listCost, reachUsd, SELL_GAP, sellTreasury, SUPPLY, treasuryUsd } from '@/game/coin';
import { compact, num, pct, price, signedPct, tl, usd } from '@/game/format';
import type { OwnCoin } from '@/game/types';
import { netWorthUsd } from '@/game/wealth';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { LineChart } from '@/ui/Chart';
import { change } from '@/ui/change';
import { AmountPicker, Btn, Card, ConfirmBtn, Meter, Row, Screen, Section, T } from '@/ui/kit';
import { Chips } from '@/ui/News';
import { TopBar } from '@/ui/TopBar';
import { C, F, tone } from '@/ui/theme';

export default function CoinScreen() {
  const s = useGameState();
  return (
    <View style={{ flex: 1 }}>
      <TopBar back={s.coin?.name ?? 'Kendi coinin'} />
      <Screen>{s.coin ? <Live c={s.coin} /> : <Launch />}</Screen>
    </View>
  );
}

const SHARES = [{ id: '0.1', label: '%10' }, { id: '0.25', label: '%25' }, { id: '0.4', label: '%40' }];
function Launch() {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const [name, setName] = useState('');
  const [share, setShare] = useState('0.25');
  const worth = netWorthUsd(s);
  const wait = s.coinRest - s.day;
  const top = Math.min(1e6 * s.macro.usCpi, s.cash / s.macro.fx - launchCost(s));
  return (
    <Card>
      <Row style={{ gap: 12 }}><Art name="varlik-benim" size={92} fallback="star-circle" /><T style={{ flex: 1 }}>Kendi kripto paranı çıkar. Reklam ilgi getirir, güven alıcıyı içeride tutar. Kendi payını sattıkça para gelir ama güven düşer.</T></Row>
      {worth < COIN_MIN_USD ? <Row><Meter label={`Borsalar kurucudan servet ister: ${usd(worth)} / ${usd(COIN_MIN_USD)}`} value={Math.max(0, Math.min(100, (worth / COIN_MIN_USD) * 100))} color={C.petrol} /></Row> : wait > 0 ? <T>Yatırımcı son projeni unutmadı: {num(wait)} gün sonra yeni coin çıkarabilirsin.</T> : (
        <>
          <TextInput accessibilityLabel="Coinin adı" value={name} onChangeText={setName} maxLength={14} placeholder="Coinin adı" placeholderTextColor={C.muted} style={{ height: 48, borderRadius: 8, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.soft, paddingHorizontal: 12, fontFamily: F.medium, fontSize: 16, color: C.ink }} />
          <T v="label">Kurucu payı</T>
          <Chips items={SHARES} value={share} onChange={setShare} />
          <T v="small">Payın büyükse satacak çok coinin olur ama yatırımcı şüphelenir: başlangıç güveni {Math.round(72 - Number(share) * 70)}.</T>
          <T v="label">Havuza koyacağın para ($)</T>
          <AmountPicker sign="$" max={top} note={(x) => <T v="small" c={C.ink}>Kuruluş masrafıyla birlikte {tl((x + launchCost(s)) * s.macro.fx)}.</T>} actions={[{ label: 'Coini çıkar', onPress: (x) => act((g) => launchCoin(g, name, x, Number(share), netWorthUsd(g))) }]} />
          <T v="small">En az $50.000. Bu para havuzda durur; coini kapatırsan kalan kısmı sana döner.</T>
        </>
      )}
    </Card>
  );
}

function Live({ c }: { c: OwnCoin }) {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const [part, setPart] = useState('0.1');
  const k = Number(part);
  const wait = SELL_GAP - (s.day - c.lastSell);
  const net = c.earned + closeUsd(c) - c.spent;
  const ch = change(c.hist, 30);
  return (
    <>
      <Card>
        <Row style={{ gap: 12 }}>
          <Art name="varlik-benim" size={64} fallback="star-circle" />
          <View style={{ flex: 1 }}><T v="big">${price(coinPrice(c))}</T><T v="small">Piyasa değeri {usd(coinPrice(c) * SUPPLY)}</T></View>
          <T v="num" c={tone(ch)}>{signedPct(ch)}</T>
        </Row>
        {c.hist.length > 1 ? <LineChart data={c.hist} height={130} color={tone(ch)} label={`${c.name} fiyat grafiği`} /> : <T v="small">Fiyat grafiği yarın çizilmeye başlar.</T>}
        <Row style={{ gap: 16 }}><Meter label="Güven" value={c.trust} color={c.trust < 35 ? C.down : C.petrol} /><Meter label="İlgi" value={c.hype} color={C.signEdge} /></Row>
        <Row style={{ justifyContent: 'space-between' }}>
          <View><T v="small">Sahibi</T><T v="num">{compact(c.holders)} kişi</T></View>
          <View><T v="small">Havuzda</T><T v="num">{usd(c.usd)}</T></View>
          <View style={{ alignItems: 'flex-end' }}><T v="small">Bugün bıraksan</T><T v="num" c={tone(net)}>{net >= 0 ? '+' : ''}{usd(net)}</T></View>
        </Row>
      </Card>
      <Section title="Büyüt">
        <Card>
          <Btn icon="bullhorn" label={`Reklam ver: ${usd(adCost(s, c))}`} onPress={() => void act(adCoin)} />
          <T v="small">İlgi artar, zamanla söner. İlgi ve güven yüksekken yeni alıcı gelir.</T>
          {c.listings < 5 ? <Btn kind="plain" icon="bank-plus" label={`Yeni borsaya gir: ${usd(listCost(s, c))}`} onPress={() => void act(listCoin)} /> : null}
          <T v="small">{c.listings} büyük borsada. Bugünkü tanınırlıkla havuz en çok {usd(reachUsd(s, c))} çeker.{c.trust < 40 ? ' Borsalar en az 40 güven ister.' : ''}</T>
        </Card>
      </Section>
      <Section title="Kurucu payın" aside={`${pct(c.treasury / SUPPLY, 0)} sende`}>
        <Card>
          <Chips items={[{ id: '0.05', label: '%5' }, { id: '0.1', label: '%10' }, { id: '0.25', label: '%25' }, { id: '0.5', label: '%50' }, { id: '1', label: 'Hepsi' }]} value={part} onChange={setPart} />
          <Btn label={wait > 0 ? `Satış ${wait} gün kilitli` : `Payının ${pct(k, 0)} kadarını sat: ${usd(treasuryUsd(c, k))}`} disabled={wait > 0 || c.treasury < 1} onPress={() => void act((g) => sellTreasury(g, k))} />
          <T v="small">Satış fiyatı ve güveni düşürür. Az az satmak daha az ürkütür.</T>
          <ConfirmBtn kind="plain" label={`Payının ${pct(k, 0)} kadarını yak`} confirm="Yakılan coin geri gelmez. Karşılığında güven artar." disabled={c.treasury < 1} onPress={() => void act((g) => burnCoin(g, k))} />
        </Card>
      </Section>
      <ConfirmBtn label="Projeyi kapat" confirm={`Coin sahipleri havuzdan parasını alır, sana ${usd(closeUsd(c))} döner. Bir süre yeni coin çıkaramazsın.`} onPress={() => void act(closeCoin)} />
    </>
  );
}
