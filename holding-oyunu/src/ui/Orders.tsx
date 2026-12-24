import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { ASSETS } from '@/game/data';
import { priceTry } from '@/game/economy';
import { addLimit, setBuyPlan, setOrder } from '@/game/engine';
import { parseAmount, price, tl } from '@/game/format';
import { quoteOf } from '@/game/orders';
import type { AssetId } from '@/game/types';
import { positionValue } from '@/game/wealth';
import { useGame, useGameState } from '@/store';

import { quoteSign } from './change';
import { AmountField, Btn, Row, T } from './kit';
import { Chips } from './News';
import { C, F } from './theme';

const pctText = (x?: number) => (x ? String(Math.round(x * 1000) / 10).replace('.', ',') : '');
/** Yüzde yazma satırı */
function PctRow({ label, hint, value, onChange }: { label: string; hint: string; value: string; onChange: (t: string) => void }) {
  return (
    <Row style={{ gap: 10 }}>
      <View style={{ flex: 1 }}><T v="label">{label}</T><T v="small">{hint}</T></View>
      <Row style={{ borderWidth: 1.5, borderColor: C.line, borderRadius: 8, backgroundColor: C.soft, paddingHorizontal: 10 }}>
        <T v="num" c={C.muted}>%</T>
        <TextInput accessibilityLabel={`${label}, yüzde`} value={value} onChangeText={(t) => onChange(t.replace(/[^\d.,]/g, '').slice(0, 5))} keyboardType="decimal-pad" placeholder="yok" placeholderTextColor={C.muted} style={{ width: 62, height: 46, fontFamily: F.head, fontSize: 19, color: C.ink, textAlign: 'right' }} />
      </Row>
    </Row>
  );
}

/** Eldeki yatırım için kendiliğinden satış sınırları */
export function GuardOrders({ id }: { id: AssetId }) {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const pos = s.positions[id];
  const [stop, setStop] = useState(pctText(pos?.stop));
  const [take, setTake] = useState(pctText(pos?.take));
  const [trail, setTrail] = useState(pctText(pos?.trail));
  if (!pos) return null;
  const read = (t: string) => { const x = parseAmount(t); return x ? x / 100 : undefined; };
  const dirty = stop !== pctText(pos.stop) || take !== pctText(pos.take) || trail !== pctText(pos.trail);
  const gain = positionValue(s, id) / pos.cost;
  // Sınırın bugünkü ekran fiyatındaki karşılığı
  const at = (k: number) => `${quoteSign(id)}${price((quoteOf(s, id) * k) / gain)}`;
  const [lo, hi, tr] = [read(stop), read(take), read(trail)];
  const top = Math.max(pos.trail ? (pos.top ?? 0) : 0, priceTry(s, id)) / priceTry(s, id);
  return (
    <View style={{ gap: 10, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 10 }}>
      <T v="label" c={C.petrol}>Kendiliğinden sat</T>
      <PctRow label="Zarar kes" hint={lo ? `Fiyat ${at(1 - Math.min(0.95, lo))} olunca hepsini satar` : 'Zarar bu orana varınca satar'} value={stop} onChange={setStop} />
      <PctRow label="Kâr al" hint={hi ? `Fiyat ${at(1 + hi)} olunca hepsini satar` : 'Kâr bu orana varınca satar'} value={take} onChange={setTake} />
      <PctRow label="İz süren" hint={tr ? `En yüksek fiyattan düşünce satar: bugün ${quoteSign(id)}${price(quoteOf(s, id) * top * (1 - Math.min(0.95, tr)))}` : 'Zirveden bu kadar gerileyince satar'} value={trail} onChange={setTrail} />
      {dirty ? <Btn small label="Emri kaydet" icon="check" onPress={() => void act((g) => { const r = setOrder(g, id, { stop: lo, take: hi, ...(tr !== pos.trail ? { trail: tr } : {}) }); return r.ok ? { ...r, message: lo || hi || tr ? 'Emir kaydedildi: sınır gelince kendiliğinden satılır.' : 'Emirler kaldırıldı.' } : r; })} /> : null}
      <T v="small">Fiyat yavaş inerse sınırından satılır. Kötü bir haberle bir anda çakılırsa daha düşükten satılabilir.</T>
    </View>
  );
}

type Kind = 'al' | 'sat' | 'plan';
const KINDS: { id: Kind; label: string }[] = [{ id: 'al', label: 'Ucuzlayınca al' }, { id: 'sat', label: 'Pahalanınca sat' }, { id: 'plan', label: 'Düzenli al' }];
/** Bekleyen emir verme kutusu */
export function OrderForm({ id }: { id: AssetId }) {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const own = s.positions[id];
  const plan = s.plans.find((x) => x.asset === id);
  const [kind, setKind] = useState<Kind>('al');
  const [at, setAt] = useState('');
  const [money, setMoney] = useState('');
  const [part, setPart] = useState('1');
  const [every, setEvery] = useState('30');
  const p = parseAmount(at) ?? 0;
  const m = parseAmount(money) ?? 0;
  const now = quoteOf(s, id);
  const quick = kind === 'al' ? [0.95, 0.9, 0.8] : [1.1, 1.25, 1.5];
  const done = (ok: boolean) => { if (ok) { setAt(''); setMoney(''); } };
  return (
    <View style={{ gap: 10 }}>
      <Chips items={own ? KINDS : KINDS.filter((x) => x.id !== 'sat')} value={kind} onChange={(k) => { setKind(k); setAt(''); }} />
      {kind === 'plan' ? (
        <>
          <Chips items={[{ id: '7', label: 'Her hafta' }, { id: '30', label: 'Her ay' }]} value={every} onChange={setEvery} />
          <AmountField value={money} onChange={setMoney} label="Her seferinde alınacak tutar" />
          <Row style={{ gap: 8 }}>
            <Btn small style={{ flex: 1 }} label={plan ? 'Değiştir' : 'Başlat'} disabled={m < 1} onPress={() => done(act((g) => setBuyPlan(g, id, m, Number(every))))} />
            {plan ? <Btn small kind="danger" style={{ flex: 1 }} label="Durdur" onPress={() => void act((g) => setBuyPlan(g, id, 0, 30))} /> : null}
          </Row>
          <T v="small">{plan ? `Şu an ${plan.every === 7 ? 'her hafta' : 'her ay'} ${tl(plan.amount)} alınıyor.` : 'Parça parça almak, yanlış günde hepsini almaktan korur.'} Kasada para yoksa o tur atlanır.</T>
        </>
      ) : (
        <>
          <T v="small">Bugünkü fiyat {quoteSign(id)}{price(now)} ({ASSETS[id].quoteUnit})</T>
          <AmountField value={at} onChange={setAt} sign={quoteSign(id)} label="Emir fiyatı" placeholder="Fiyatı yaz" scales={false} />
          <Chips items={quick.map((k) => ({ id: String(k), label: `${k < 1 ? '−' : '+'}%${Math.round(Math.abs(k - 1) * 100)}` }))} value="" onChange={(k) => setAt(price(now * Number(k)))} />
          {kind === 'al' ? <AmountField value={money} onChange={setMoney} label="Alınacak tutar" /> : <Chips items={[{ id: '0.25', label: 'Çeyreği' }, { id: '0.5', label: 'Yarısı' }, { id: '1', label: 'Hepsi' }]} value={part} onChange={setPart} />}
          <Btn small label="Emri ver" icon="clock-outline" disabled={p <= 0 || (kind === 'al' && m < 1)} onPress={() => done(act((g) => addLimit(g, { asset: id, side: kind, price: p, amount: kind === 'al' ? m : Number(part) })))} />
        </>
      )}
    </View>
  );
}
