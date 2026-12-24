import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { ASSETS } from '@/game/data';
import { bookValue, DESK, deskHire, deskMax, deskValue, deskWage, fundDesk, hireDesk, setDeskAuto, shrinkDesk, tipGain } from '@/game/desk';
import { buyAsset, sellAsset, setOrder } from '@/game/engine';
import { pct, price, signedPct, signedTl, tl } from '@/game/format';
import type { AssetId, Tip } from '@/game/types';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { quoteSign } from '@/ui/change';
import { AmountPicker, Btn, Card, ConfirmBtn, Row, Screen, Section, Sym, T, Toggle } from '@/ui/kit';
import { TopBar } from '@/ui/TopBar';
import { C, tone } from '@/ui/theme';

export default function DeskScreen() {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const d = s.desk;
  const next = DESK[d.level + 1];
  const open = d.tips.filter((t) => t.result === undefined);
  const closed = d.tips.filter((t) => t.result !== undefined);
  const total = d.hit + d.miss;
  const book = Object.keys(d.book) as AssetId[];
  return (
    <View style={{ flex: 1 }}>
      <TopBar back="Yatırım masası" />
      <Screen>
        <Card>
          <Row style={{ gap: 12 }}>
            <Art name="mentor" size={84} fallback="account-tie" />
            <View style={{ flex: 1, gap: 2 }}>
              <T v="title">{d.level ? DESK[d.level].name : 'Kendi analistlerin'}</T>
              <T v="small">{d.level ? DESK[d.level].note : 'Haberleri, bilançoları ve ekonomiyi okur; hangi yatırımı al, hangisini sat, nedeniyle söyler. Yanıldıkları da olur.'}</T>
            </View>
          </Row>
          {d.level ? (
            <Row style={{ justifyContent: 'space-between' }}>
              <View><T v="small">İsabet</T><T v="num">{total ? pct(d.hit / total, 0) : 'Yeni'}</T></View>
              <View><T v="small">Biten tavsiye</T><T v="num">{total}</T></View>
              <View style={{ alignItems: 'flex-end' }}><T v="small">Aylık gider</T><T v="num">{tl(deskWage(s))}</T></View>
            </Row>
          ) : null}
          {next ? (
            <View style={{ gap: 8, borderTopWidth: d.level ? 1 : 0, borderTopColor: C.line, paddingTop: d.level ? 10 : 0 }}>
              <T v="label">{d.level ? `Sıradaki: ${next.name}` : next.name}</T>
              <T v="small">{d.level ? next.note : ''}{d.level ? ' ' : ''}Aylık gideri {tl(next.wage * s.macro.cpi)}. Yaklaşık {next.every} günde bir tavsiye.</T>
              <Btn label={`${d.level ? 'Büyüt' : 'Kur'}: ${tl(deskHire(s, d.level + 1))}`} disabled={s.cash < deskHire(s, d.level + 1)} onPress={() => void act((g) => hireDesk(g, g.desk.level + 1))} />
            </View>
          ) : null}
        </Card>

        {d.level ? (
          <Section title="Açık tavsiyeler" aside={open.length ? `${open.length} tane` : undefined}>
            {open.length ? open.map((t) => <TipCard key={t.id} t={t} />) : <Card><T>Ekip piyasayı inceliyor. Güçlü bir işaret görünce burada yazar.</T></Card>}
          </Section>
        ) : null}

        {d.level ? (
          <Section title="Masanın kendi parası" aside={`Toplam ${tl(deskValue(s))}`}>
            <Card>
              <Toggle label="Tavsiyeleri kendisi uygulasın" hint={`Yalnız bu bütçeyle; tek işlemde en çok ${tl(deskMax(s))}`} value={d.auto} onChange={(v) => void act((g) => setDeskAuto(g, v))} />
              <Row style={{ justifyContent: 'space-between' }}>
                <View><T v="small">Boştaki para</T><T v="num">{tl(d.budget)}</T></View>
                <View style={{ alignItems: 'flex-end' }}><T v="small">Biten işlemlerin sonucu</T><T v="num" c={tone(d.profit)}>{signedTl(d.profit)}</T></View>
              </Row>
              {book.map((id) => { const b = d.book[id]; const v = bookValue(s, id); return b ? (
                <Row key={id} style={{ gap: 10 }}><Art name={`varlik-${id}`} fallback={ASSETS[id].icon} size={36} /><T v="label" style={{ flex: 1 }}>{ASSETS[id].name}</T><View style={{ alignItems: 'flex-end' }}><T v="num">{tl(v)}</T><T v="small" c={tone(v - b.cost)}>{signedPct(v / b.cost - 1)}</T></View></Row>
              ) : null; })}
              <AmountPicker max={Math.max(s.cash, d.budget)} actions={[{ label: 'Para ver', onPress: (x) => act((g) => fundDesk(g, x)) }, { label: 'Geri al', kind: 'plain', disabled: d.budget < 1, onPress: (x) => act((g) => fundDesk(g, -x)) }]} />
            </Card>
          </Section>
        ) : null}

        {closed.length ? (
          <Section title="Karne">
            <Card style={{ gap: 0, paddingVertical: 4 }}>
              {closed.slice(0, 15).map((t, i) => (
                <Row key={t.id} style={{ gap: 10, paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
                  <Sym name={(t.result ?? 0) > 0 ? 'check-circle' : 'close-circle'} size={20} color={(t.result ?? 0) > 0 ? C.up : C.down} />
                  <T style={{ flex: 1 }}>{ASSETS[t.asset].name} için “{t.side}”</T>
                  <T v="num" c={tone(t.result ?? 0)}>{signedPct(t.result ?? 0)}</T>
                </Row>
              ))}
            </Card>
          </Section>
        ) : null}
        {d.level ? <ConfirmBtn label={d.level > 1 ? 'Ekibi küçült' : 'Masayı kapat'} confirm={`${tl(deskWage(s) * 2)} tazminat ödenir.${d.level === 1 ? ' Masanın parası kasana döner.' : ''}`} onPress={() => void act(shrinkDesk)} /> : null}
      </Screen>
    </View>
  );
}

function TipCard({ t }: { t: Tip }) {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const a = ASSETS[t.asset];
  const up = t.side === 'al';
  const own = s.positions[t.asset];
  const gain = tipGain(s, t);
  const amount = Math.floor(s.cash * 0.1);
  const sign = quoteSign(t.asset);
  return (
    <Card style={{ borderLeftWidth: 5, borderLeftColor: up ? C.up : C.down }}>
      <Pressable accessibilityRole="button" onPress={() => router.push(`/varlik/${t.asset}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Art name={`varlik-${t.asset}`} fallback={a.icon} size={48} />
        <View style={{ flex: 1 }}>
          <T v="label">{a.name}</T>
          <T v="small">Güven {'●'.repeat(t.conf)}{'○'.repeat(5 - t.conf)}, {Math.max(0, t.due - s.day)} gün kaldı</T>
        </View>
        <View style={{ alignItems: 'flex-end' }}><T v="num" c={up ? C.up : C.down}>{up ? 'AL' : 'SAT'}</T><T v="small" c={tone(gain)}>{signedPct(gain)}</T></View>
      </Pressable>
      {t.why.map((w) => <Row key={w} style={{ gap: 6, alignItems: 'flex-start' }}><Sym name="chevron-right" size={18} color={C.muted} /><T style={{ flex: 1 }}>{w}</T></Row>)}
      <T v="small">Tavsiye günü {sign}{price(t.price)}. Hedef {sign}{price(t.target)}, vazgeçme sınırı {sign}{price(t.stop)}.</T>
      {up ? (
        <Btn small label={amount >= 1000 ? `Kasanın %10’uyla al: ${tl(amount)}` : 'Kasada para yok'} disabled={amount < 1000 || !!own} onPress={() => void act((g) => {
          const r = buyAsset(g, t.asset, amount);
          if (!r.ok) return r;
          // Masanın hedefi ve sınırı emir olarak kurulur
          const o = setOrder(r.state, t.asset, { stop: Math.max(0.01, 1 - t.stop / g.assets[t.asset].price), take: Math.max(0.01, t.target / g.assets[t.asset].price - 1) });
          return o.ok ? { ...o, message: `${r.message} Hedef ve zarar sınırı emir olarak kuruldu.` } : r;
        })} />
      ) : own ? <Btn small kind="danger" label="Elindekini sat" onPress={() => void act((g) => sellAsset(g, t.asset, 1))} /> : <T v="small">Elinde bu yatırımdan yok; almak için acele etme.</T>}
      {up && own ? <T v="small">Bu yatırım zaten elinde var.</T> : null}
    </Card>
  );
}
