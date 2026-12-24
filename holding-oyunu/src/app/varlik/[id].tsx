import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ASSETS } from '@/game/data';
import { priceTry } from '@/game/economy';
import { tipGain } from '@/game/desk';
import { buyAsset, sellAsset } from '@/game/engine';
import { num, pct, price, signedPct, signedTl, tl } from '@/game/format';
import { FUTURE_IDS } from '@/game/futures';
import { feeOf, holdingShare, lockedQty, quoteBuy, quoteSell, sellableQty } from '@/game/market';
import { inDip } from '@/game/memes';
import { isStock } from '@/game/stocks';
import type { AssetId } from '@/game/types';
import { bustOdds, herdOdds, noticeAt } from '@/game/whale';
import { positionValue } from '@/game/wealth';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { LineChart } from '@/ui/Chart';
import { CompanyCard } from '@/ui/CompanyCard';
import { change, quoteHist, quoteNow, quoteSign } from '@/ui/change';
import { AmountPicker, Btn, Card, Row, Section, Sym, T } from '@/ui/kit';
import { NewsRow } from '@/ui/News';
import { GuardOrders, OrderForm } from '@/ui/Orders';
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
  const hist = quoteHist(s, id).slice(-(days + 1));
  const ch = change(hist, days);
  const pos = s.positions[id];
  const value = positionValue(s, id);
  const locked = lockedQty(s, id);
  const free = sellableQty(s, id) > 1e-9;
  const sellable = pos ? quoteSell(s, id, sellableQty(s, id)).money : 0;
  const starred = s.watch.includes(id);
  const tip = s.desk.tips.find((t) => t.asset === id && t.result === undefined);
  const banned = isStock(id) && s.probe.banUntil > s.day;
  const share = holdingShare(s, id);
  /** Büyük işlemin fiyata etkisi ve doğuracağı yankı */
  const whale = (move: number, slip: number, amount: number) => {
    if (Math.abs(move) < 0.01) return null;
    const seen = Math.abs(move) >= noticeAt(id);
    return (
      <View style={{ backgroundColor: C.soft, borderRadius: 8, padding: 10, gap: 2 }}>
        <T v="label">{move > 0 ? 'Bu alım fiyatı' : 'Bu satış fiyatı'} {pct(Math.abs(Math.exp(move) - 1), 0)} {move > 0 ? 'yükseltir' : 'düşürür'}</T>
        <T v="small">Kendi fiyatını oynattığın için {tl(slip)} ({pct(slip / amount, 0)}) kaybedersin. İtmenin çoğu günler içinde geri döner.</T>
        {seen ? <T v="small" c={C.ink}>Dikkat çeker: {pct(herdOdds(s, id), 0)} olasılıkla kalabalık peşine takılır, {pct(bustOdds(s, id), 0)} olasılıkla oyun ters teper.{isStock(id) ? ' Kurul inceleme açabilir.' : ''}</T> : null}
      </View>
    );
  };
  const news = s.news.filter((n) => n.moves?.some((m) => m.id === id)).slice(0, 6);
  return (
    <View style={{ flex: 1 }}>
      <TopBar back={a.name} />
      <GuideScreen>
        <Card>
          <Row style={{ justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <Art name={`varlik-${id}`} fallback={a.icon} size={72} />
            <View style={{ flex: 1 }}>
              <T v="big">{quoteSign(id)}{price(quoteNow(s, id))}</T>
              <T v="small">{a.quoteUnit}{(a.quoteUnit === a.unit && a.currency === 'TRY') || id === 'usd' ? '' : ` · 1 ${a.unit} ₺${price(priceTry(s, id))}`}</T>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Pressable accessibilityRole="button" accessibilityLabel={starred ? 'İzleme listesinden çıkar' : 'İzleme listesine ekle'} hitSlop={8} onPress={() => void act((g) => ({ ok: true, state: { ...g, watch: starred ? g.watch.filter((x) => x !== id) : [...g.watch, id] }, message: '' }))} style={{ padding: 6 }}>
                <Sym name={starred ? 'star' : 'star-outline'} size={24} color={starred ? C.signEdge : C.muted} />
              </Pressable>
              <T v="num" c={tone(ch)}>{signedPct(ch)}</T>
            </View>
          </Row>
          <LineChart data={hist} height={170} color={tone(ch)} label={`${a.name} fiyat grafiği`} />
          <Row style={{ gap: 6 }}>
            {RANGES.map((r) => (
              <Pressable key={r.d} accessibilityRole="button" accessibilityState={{ selected: days === r.d }} onPress={() => setDays(r.d)} style={{ flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 8, backgroundColor: days === r.d ? C.petrol : C.soft }}>
                <T v="label" c={days === r.d ? '#fff' : C.petrol}>{r.label}</T>
              </Pressable>
            ))}
          </Row>
          <T>{a.note}{a.meme && inDip(id, s.assets[id].price) ? ' Şu an dipte: aylarca böyle kalabilir, bir sabah katlanabilir. Alıcı satıcı az olduğu için ancak küçük para girer.' : ''}</T>
          {id === 'usd' ? <T v="small">Merkez Bankası kuru ₺45 ile ₺55 arasında tutar.</T> : null}
          {FUTURE_IDS.includes(id) ? <Btn small kind="plain" icon="swap-vertical-bold" label="Vadeli işlem yap" onPress={() => router.push({ pathname: '/vadeli', params: { id } })} /> : null}
        </Card>

        {tip ? (
          <Card style={{ borderLeftWidth: 5, borderLeftColor: tip.side === 'al' ? C.up : C.down }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <T v="label">Masanın tavsiyesi: {tip.side === 'al' ? 'al' : 'sat'}</T>
              <T v="num" c={tone(tipGain(s, tip))}>{signedPct(tipGain(s, tip))}</T>
            </Row>
            <T v="small">{tip.why.join('. ')}. Hedef {quoteSign(id)}{price(tip.target)}, sınır {quoteSign(id)}{price(tip.stop)}.</T>
          </Card>
        ) : null}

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
              {share >= 0.001 ? <T v="small">Şirketin {pct(share)} payı sende.</T> : null}
              {free ? (
                <AmountPicker
                  key={`sat-${id}`}
                  max={Math.max(1, sellable)}
                  note={(x) => { const d = quoteSell(s, id, sellableQty(s, id) * Math.min(1, x / Math.max(1, sellable))); return whale(d.move, d.slip, x); }}
                  actions={[{ label: 'Sat', kind: 'plain', onPress: (x) => act((g) => sellAsset(g, id, x >= Math.floor(sellable) ? 1 : (x / sellable) * (sellableQty(g, id) / pos.qty))) }]}
                />
              ) : null}
              {locked > 0 ? <T v="small" c={C.ink}>{free ? `${tl((value * locked) / pos.qty)} değerindeki bugünkü alımın` : 'Bugünkü alımın'} yarın satılabilir.</T> : null}
              <GuardOrders key={`emir-${id}`} id={id} />
            </Card>
          </Section>
        ) : null}

        <Section title="Satın al" aside={`Kasada ${tl(s.cash)}`}>
          <TutorialTarget id="satin-al"><Card>
            {banned ? <T c={C.down}>Kurul yasağı: {s.probe.banUntil - s.day} gün daha hisse alamazsın.</T> : null}
            <AmountPicker max={s.cash} note={(x) => { const d = quoteBuy(s, id, x); return whale(d.move, d.slip, x); }} actions={[{ label: 'Al', disabled: banned, onPress: (x) => act((g) => buyAsset(g, id, x)) }]} />
            <T v="small">Komisyon {pct(feeOf(id))}. Tutarı elle de yazabilirsin. Aldığını ertesi gün satabilirsin.</T>
          </Card></TutorialTarget>
        </Section>
        {s.tutorial === null ? (
          <Section title="Emir ver" aside={s.limits.some((x) => x.asset === id) ? `${s.limits.filter((x) => x.asset === id).length} emir bekliyor` : undefined}>
            <Card><OrderForm key={id} id={id} /></Card>
          </Section>
        ) : null}
        {isStock(id) ? <CompanyCard id={id} /> : null}
        {news.length ? (
          <Section title={`${a.name} haberleri`}>
            <Card style={{ gap: 0, paddingVertical: 2 }}>{news.map((n, i) => <NewsRow key={n.id} n={n} first={i === 0} />)}</Card>
          </Section>
        ) : null}
      </GuideScreen>
    </View>
  );
}
