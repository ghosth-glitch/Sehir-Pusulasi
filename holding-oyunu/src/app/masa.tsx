import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { ASSETS } from '@/game/data';
import { bookValue, checkup, DESK, deskHire, deskMax, deskValue, deskWage, fundDesk, hireDesk, modestBuy, RISK_LABEL, riskOf, safeShare, setDeskAuto, shrinkDesk, tipGain } from '@/game/desk';
import { fundValue, moveDeskToFund, unitPrice } from '@/game/fund';
import { buyAsset, sellAsset, setOrder } from '@/game/engine';
import { pct, price, signedPct, signedTl, tl } from '@/game/format';
import type { AssetId, Tip } from '@/game/types';
import { netWorth } from '@/game/wealth';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { quoteSign } from '@/ui/change';
import { Btn, Card, ConfirmBtn, Row, Screen, Section, Sym, T, Toggle } from '@/ui/kit';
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
  const checks = checkup(s, netWorth(s));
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
              <T v="small">{d.level ? DESK[d.level].note : 'Haberleri, bilançoları ve ekonomiyi okuyup rapor yazar; hangi yatırıma fazla yüklendiğini söyler. Raporları sık sık yanılır.'}</T>
            </View>
          </Row>
          {d.level ? (
            <Row style={{ justifyContent: 'space-between' }}>
              <View><T v="small">İsabet</T><T v="num">{total ? pct(d.hit / total, 0) : 'Yeni'}</T></View>
              <View><T v="small">Biten rapor</T><T v="num">{total}</T></View>
              <View style={{ alignItems: 'flex-end' }}><T v="small">Aylık gider</T><T v="num">{tl(deskWage(s))}</T></View>
            </Row>
          ) : null}
          {next ? (
            <View style={{ gap: 8, borderTopWidth: d.level ? 1 : 0, borderTopColor: C.line, paddingTop: d.level ? 10 : 0 }}>
              <T v="label">{d.level ? `Sıradaki: ${next.name}` : next.name}</T>
              <T v="small">{d.level ? next.note : ''}{d.level ? ' ' : ''}Aylık gideri {tl(next.wage * s.macro.cpi)}. Yaklaşık {next.every} günde bir rapor.</T>
              <Btn label={`${d.level ? 'Büyüt' : 'Kur'}: ${tl(deskHire(s, d.level + 1))}`} disabled={s.cash < deskHire(s, d.level + 1)} onPress={() => void act((g) => hireDesk(g, g.desk.level + 1))} />
            </View>
          ) : null}
        </Card>

        {d.level ? (
          <Section title="Fon grubu">
            <Card>
              <Row style={{ gap: 10 }}>
                <Art name="olay-fon_oda" size={112} fallback="briefcase-account" />
                <View style={{ flex: 1, gap: 2 }}>
                  {s.fund ? <><T v="small">Fonun değeri</T><T v="big">{tl(fundValue(s))}</T><T v="num" c={tone(unitPrice(s) - 1)}>{signedPct(unitPrice(s) - 1)}</T></> : <T>Paranı ekibe ver, kendileri işletsin. Kazandıkları ay da olur, kaybettikleri de.</T>}
                </View>
              </Row>
              <Btn label={s.fund ? 'Fonu yönet' : 'Fon kur'} onPress={() => router.push('/fon')} />
            </Card>
          </Section>
        ) : null}

        {d.level ? (
          <Section title="Portföyünün sağlığı">
            <Card>
              {checks.length ? checks.map((x) => (
                <Row key={x.title} style={{ gap: 10, alignItems: 'flex-start' }}>
                  <Sym name={x.tone === 'iyi' ? 'shield-check' : 'alert'} size={24} color={x.tone === 'iyi' ? C.up : C.down} />
                  <View style={{ flex: 1 }}><T v="label">{x.title}</T><T v="small">{x.body}</T></View>
                  {x.asset ? <Btn small kind="plain" label="Aç" onPress={() => router.push(`/varlik/${x.asset}`)} /> : null}
                </Row>
              )) : <T>Yatırımın yok. Bir şey alınca ekip dağılımını burada inceler.</T>}
            </Card>
          </Section>
        ) : null}

        {d.level ? (
          <Section title="Açık raporlar" aside={open.length ? `${open.length} tane` : undefined}>
            {open.length ? open.map((t) => <TipCard key={t.id} t={t} />) : <Card><T>Ekip piyasayı inceliyor. Güçlü bir işaret görünce burada yazar.</T></Card>}
          </Section>
        ) : null}

        {d.level && (d.budget >= 1 || book.length) ? (
          <Section title="Masanın kendi parası" aside={`Toplam ${tl(deskValue(s))}`}>
            <Card>
              <Toggle label="Raporları kendisi uygulasın" hint={`Yalnız bu bütçeyle; tek işlemde en çok ${tl(deskMax(s))}`} value={d.auto} onChange={(v) => void act((g) => setDeskAuto(g, v))} />
              <Row style={{ justifyContent: 'space-between' }}>
                <View><T v="small">Boştaki para</T><T v="num">{tl(d.budget)}</T></View>
                <View style={{ alignItems: 'flex-end' }}><T v="small">Biten işlemlerin sonucu</T><T v="num" c={tone(d.profit)}>{signedTl(d.profit)}</T></View>
              </Row>
              {book.map((id) => { const b = d.book[id]; const v = bookValue(s, id); return b ? (
                <Row key={id} style={{ gap: 10 }}><Art name={`varlik-${id}`} fallback={ASSETS[id].icon} size={36} /><T v="label" style={{ flex: 1 }}>{ASSETS[id].name}</T><View style={{ alignItems: 'flex-end' }}><T v="num">{tl(v)}</T><T v="small" c={tone(v - b.cost)}>{signedPct(v / b.cost - 1)}</T></View></Row>
              ) : null; })}
              <Btn small label="Hepsini fon grubuna taşı" onPress={() => void act(moveDeskToFund)} />
              <Btn small kind="plain" label={d.budget >= 1 ? `Boştaki ${tl(d.budget)} kasaya dönsün` : 'Boşta para yok'} disabled={d.budget < 1} onPress={() => void act((g) => fundDesk(g, -g.desk.budget))} />
            </Card>
          </Section>
        ) : null}

        {closed.length ? (
          <Section title="Karne">
            <Card style={{ gap: 0, paddingVertical: 4 }}>
              {closed.slice(0, 15).map((t, i) => (
                <Row key={t.id} style={{ gap: 10, paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
                  <Sym name={(t.result ?? 0) > 0 ? 'check-circle' : 'close-circle'} size={20} color={(t.result ?? 0) > 0 ? C.up : C.down} />
                  <T style={{ flex: 1 }}>{ASSETS[t.asset].name}: {t.side === 'al' ? 'olumlu' : 'olumsuz'}</T>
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
  const risk = riskOf(t.asset);
  const share = safeShare(t.asset);
  const amount = modestBuy(s, t.asset, netWorth(s));
  const loss = Math.abs(t.stop / t.price - 1);
  const sign = quoteSign(t.asset);
  return (
    <Card style={{ borderLeftWidth: 5, borderLeftColor: up ? C.up : C.down }}>
      <Pressable accessibilityRole="button" onPress={() => router.push(`/varlik/${t.asset}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Art name={`varlik-${t.asset}`} fallback={a.icon} size={48} />
        <View style={{ flex: 1 }}>
          <T v="label">{a.name}</T>
          <T v="small">Risk: {RISK_LABEL[risk].toLocaleLowerCase('tr-TR')}, {Math.max(0, t.due - s.day)} gün kaldı</T>
        </View>
        <View style={{ alignItems: 'flex-end' }}><T v="num" c={up ? C.up : C.down}>{up ? 'Olumlu' : 'Olumsuz'}</T><T v="small" c={tone(gain)}>{signedPct(gain)}</T></View>
      </Pressable>
      {t.why.map((w) => <Row key={w} style={{ gap: 6, alignItems: 'flex-start' }}><Sym name="chevron-right" size={18} color={C.muted} /><T style={{ flex: 1 }}>{w}</T></Row>)}
      {t.con ? <Row style={{ gap: 6, alignItems: 'flex-start' }}><Sym name="alert-outline" size={18} color={C.down} /><T style={{ flex: 1 }}>Karşı görüş: {t.con}</T></Row> : null}
      <T v="small">Rapor günü {sign}{price(t.price)}, vazgeçme sınırı {sign}{price(t.stop)}. {up ? `Ters giderse yaklaşık ${pct(loss, 0)} kaybettirir; servetinin en çok ${pct(share, 0)} kadarını koy.` : 'Bu bir ihtimaldir, kesin bilgi değil.'}</T>
      {up ? (
        <Btn small label={amount >= 1000 ? `Ölçülü al: ${tl(amount)}` : 'Kasada para yok'} disabled={amount < 1000 || !!own} onPress={() => void act((g) => {
          const r = buyAsset(g, t.asset, amount);
          if (!r.ok) return r;
          // Masanın hedefi ve sınırı emir olarak kurulur
          const o = setOrder(r.state, t.asset, { stop: Math.max(0.01, 1 - t.stop / g.assets[t.asset].price), take: Math.max(0.01, t.target / g.assets[t.asset].price - 1) });
          return o.ok ? { ...o, message: `${r.message} Zarar sınırı ve hedef emir olarak kuruldu.` } : r;
        })} />
      ) : own ? <Btn small kind="danger" label="Elindekini sat" onPress={() => void act((g) => sellAsset(g, t.asset, 1))} /> : <T v="small">Elinde bu yatırımdan yok; almak için acele etme.</T>}
      {up && own ? <T v="small">Bu yatırım zaten elinde var.</T> : null}
    </Card>
  );
}
