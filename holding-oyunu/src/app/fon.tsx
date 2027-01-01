import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ASSETS } from '@/game/data';
import { DESK } from '@/game/desk';
import { date, monthLabel, pct, signedPct, signedTl, tl } from '@/game/format';
import { callFund, canRig, deskResult, FUND_BONUS, FUND_DESK_IDS, FUND_DESKS, FUND_FEE, FUND_STYLE_IDS, FUND_STYLES, FUND_WAIT, fundMin, fundResult, fundValue, holdValue, opValue, payFund, setFundRig, setFundStyle, unitPrice } from '@/game/fund';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { LineChart } from '@/ui/Chart';
import { AmountPicker, Btn, Card, ConfirmBtn, Row, Screen, Section, Sym, T } from '@/ui/kit';
import { Chips } from '@/ui/News';
import { TopBar } from '@/ui/TopBar';
import { C, tone } from '@/ui/theme';

const Cell = ({ k, v, c, right }: { k: string; v: string; c?: string; right?: boolean }) => <View style={{ flex: 1, alignItems: right ? 'flex-end' : 'flex-start' }}><T v="small">{k}</T><T v="num" c={c}>{v}</T></View>;

export default function FundScreen() {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const f = s.fund;
  const [side, setSide] = useState<'ekle' | 'cek'>('ekle');
  const min = fundMin(s);

  if (!f) {
    return (
      <View style={{ flex: 1 }}>
        <TopBar back="Fon grubu" />
        <Screen>
          <Card>
            <View style={{ alignItems: 'center' }}><Art name="olay-fon_oda" size={220} fallback="briefcase-account" /></View>
            <T v="title">Paranı ekip işletsin</T>
            <T>Dört masa, verdiğin parayı gerçek piyasada alıp satar. Ne aldıklarını, neden sattıklarını burada görürsün. İyi ay da olur kötü ay da; fon zarar edebilir.</T>
            <T v="small">Yılda {pct(FUND_FEE, 0)} yönetim ücreti alırlar. Rekor kıran kârdan da {pct(FUND_BONUS, 0)} prim keserler. Paranı istediğin an geri çağırırsın, {FUND_WAIT} gün sonra kasana geçer.</T>
          </Card>
          {s.desk.level === 0 ? (
            <Card><Row style={{ gap: 8 }}><Sym name="lock-outline" size={22} color={C.down} /><T style={{ flex: 1 }}>Fonu yatırım masasındaki ekip işletir. Önce masayı kur.</T></Row><Btn label="Yatırım masasına git" onPress={() => router.push('/masa')} /></Card>
          ) : (
            <Section title="Ne kadar vereceksin?" aside={`En az ${tl(min)}`}>
              <Card><AmountPicker max={s.cash} note={(x) => (x < min ? <T v="small" c={C.down}>En az {tl(min)} gerekir.</T> : <T v="small">Kasanda {tl(Math.max(0, s.cash - x))} kalır. Kaybetmeyi göze alabileceğin kadarını ver.</T>)} actions={[{ label: 'Fonu kur', disabled: s.cash < min, onPress: (x) => act((g) => payFund(g, x)) }]} /></Card>
            </Section>
          )}
          <Section title="Ekip">{FUND_DESK_IDS.map((d) => <Boss key={d} d={d} />)}</Section>
        </Screen>
      </View>
    );
  }

  const total = fundValue(s);
  const waiting = f.exit?.amount ?? 0;
  const left = Math.max(0, total - waiting);
  const unit = unitPrice(s);
  const inf = s.macro.cpi / f.cpi - 1;
  const rigged = FUND_STYLES[f.style].share.tahta > 0;
  const can = canRig(s);
  const month = unit / f.open - 1;
  const spread = [...FUND_DESK_IDS.map((d) => ({ id: d as string, name: FUND_DESKS[d].name, v: f.holds.filter((h) => h.by === d).reduce((n, h) => n + holdValue(s, h), 0) + (d === 'tahta' ? opValue(s, f.op) : 0), c: HUE[d] })), { id: 'nakit', name: 'Boşta', v: f.cash, c: '#B9C4C9' }].filter((x) => x.v > total * 0.001);
  return (
    <View style={{ flex: 1 }}>
      <TopBar back="Fon grubu" />
      <Screen>
        <Card>
          <Row style={{ gap: 10 }}>
            <Art name="olay-fon_oda" size={112} fallback="briefcase-account" />
            <View style={{ flex: 1 }}><T v="small">Fonun değeri</T><T v="big">{tl(total)}</T><T v="num" c={tone(unit - 1)}>{signedPct(unit - 1)}</T><T v="small">Aynı sürede enflasyon {signedPct(inf)}</T></View>
          </Row>
          {f.hist.length > 2 ? <LineChart data={f.hist} height={110} color={unit >= 1 ? C.up : C.down} label="Pay fiyatı" /> : null}
          <Row><Cell k="Yatırdığın" v={tl(f.in)} /><Cell k="Çektiğin" v={tl(f.out)} /><Cell k="Sonuç" v={signedTl(fundResult(s))} c={tone(fundResult(s))} right /></Row>
          <T>{mood(month, f.holds.length)}</T>
          {f.exit ? <Row style={{ gap: 8 }}><Sym name="clock-outline" size={20} color={C.petrol} /><T v="label" style={{ flex: 1 }}>{f.exit.all ? 'Fon kapanıyor' : `${tl(f.exit.amount)} çekiliyor`}, {Math.max(0, f.exit.due - s.day)} gün kaldı.</T></Row> : null}
        </Card>

        {f.exit?.all ? null : (
          <Section title="Para ekle ya da çek">
            <Card>
              <Chips items={[{ id: 'ekle', label: 'Ekle' }, { id: 'cek', label: 'Çek' }]} value={side} onChange={setSide} />
              {side === 'ekle' ? (
                <AmountPicker key="ekle" max={s.cash} actions={[{ label: 'Fona ekle', disabled: s.cash < 1, onPress: (x) => act((g) => payFund(g, x)) }]} />
              ) : (
                <AmountPicker key="cek" max={left} note={(x) => (x + waiting >= total * 0.98 ? <T v="small" c={C.down}>Bu, fonun tamamı. Her şey satılır ve fon kapanır.</T> : null)} actions={[{ label: 'Kasaya çek', kind: 'plain', disabled: left < 1, onPress: (x) => act((g) => callFund(g, x)) }]} />
              )}
              <T v="small">{side === 'ekle' ? `Kasanda ${tl(Math.max(0, s.cash))} var.` : `Fonda ${tl(left)} var. Çektiğin para ${FUND_WAIT} gün sonra kasana geçer.`}</T>
            </Card>
          </Section>
        )}

        <Section title="Yönetim tarzı">
          <Card>
            <Chips items={FUND_STYLE_IDS.map((id) => ({ id, label: FUND_STYLES[id].name }))} value={f.style} onChange={(v) => void act((g) => setFundStyle(g, v))} />
            <T>{FUND_STYLES[f.style].note}</T>
            <View style={{ flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden', backgroundColor: C.line }}>{spread.map((x) => <View key={x.id} style={{ flex: x.v / total, backgroundColor: x.c }} />)}</View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 2 }}>{spread.map((x) => <Row key={x.id} style={{ gap: 5 }}><View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: x.c }} /><T v="small">{x.name} {pct(x.v / total, 0)}</T></Row>)}</View>
          </Card>
        </Section>

        <Section title="Özel işlemler">
          <Card style={{ backgroundColor: f.rig ? '#EFE8F6' : C.card }}>
            <Row style={{ gap: 10 }}>
              <Art name="olay-fon_tahta" size={112} fallback="incognito" still={!f.rig} />
              <View style={{ flex: 1 }}><T v="label">Rıza Kurt fiyatla oynasın mı?</T><T v="small">Küçük bir tahtayı sessizce toplar, bir günde fiyatı fırlatır, peşine takılanlara satar.</T></View>
            </Row>
            <T v="small">Üç denemenin ikisi zararla biter; tutan biri ötekilerin acısını çıkarabilir. Hisse senedinde yakalanırsa Kurul ceza keser, 90 gün sana da fona da hisse aldırmaz.</T>
            {f.rig ? (
              <>
                <T v="label">{!rigged ? 'Temkinli yönetimde bu masa çalışmaz.' : f.op ? `Operasyon sürüyor: ${{ topla: 'sessizce topluyor', patlat: 'fiyatı fırlatmaya hazır', bosalt: 'kalabalığa satıyor' }[f.op.step]}. Hangi tahta olduğunu bitince öğrenirsin.` : can ? 'Uygun bir tahta arıyor.' : 'Fon henüz bir fiyatı oynatacak kadar büyük değil.'}</T>
                <Btn small kind="plain" label="İzni kaldır" onPress={() => void act((g) => setFundRig(g, false))} />
              </>
            ) : <ConfirmBtn label="İzin ver" confirm="Ceza riski holdingine de yansır. Kurul’un kararı fonun parasını aşarsa kalanı kasandan çıkar." onPress={() => void act((g) => setFundRig(g, true))} />}
          </Card>
        </Section>

        <Section title="Masaların karnesi">
          {FUND_DESK_IDS.filter((d) => d !== 'tahta' || f.rig || f.pl.tahta !== 0).map((d) => <Boss key={d} d={d} result={deskResult(s, d)} />)}
        </Section>

        <Section title="Elindekiler" aside={f.holds.length ? `${f.holds.length} yatırım` : undefined}>
          <Card style={{ gap: 0, paddingVertical: 4 }}>
            {f.holds.length ? [...f.holds].sort((a, b) => holdValue(s, b) - holdValue(s, a)).map((h, i) => {
              const v = holdValue(s, h);
              return (
                <Pressable key={h.asset} accessibilityRole="button" onPress={() => router.push(`/varlik/${h.asset}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
                  <Art name={`varlik-${h.asset}`} fallback={ASSETS[h.asset].icon} size={40} />
                  <View style={{ flex: 1 }}><T v="label">{ASSETS[h.asset].name}</T><T v="small">{FUND_DESKS[h.by].name}, {s.day - h.day} gündür</T></View>
                  <View style={{ alignItems: 'flex-end' }}><T v="num">{tl(v)}</T><T v="small" c={tone(v - h.cost)}>{signedPct(v / h.cost - 1)}</T></View>
                </Pressable>
              );
            }) : <T style={{ paddingVertical: 8 }}>Ekip ilk alımlarını hazırlıyor. Boştaki para gecelik faizde bekler.</T>}
          </Card>
        </Section>

        {f.months.length ? (
          <Section title="Ay ay sonuç">
            <Card><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{[...f.months].reverse().map((m) => <View key={m.day} style={{ width: '22%', flexGrow: 1, borderRadius: 8, paddingVertical: 6, alignItems: 'center', backgroundColor: m.r >= 0 ? '#E3F4E8' : '#FBE6E3' }}><T v="num" c={tone(m.r)}>{signedPct(m.r)}</T><T v="small">{monthLabel(m.day - 1).split(' ')[0]}</T></View>)}</View></Card>
          </Section>
        ) : null}

        {f.log.length ? (
          <Section title="İşlem defteri">
            <Card style={{ gap: 0, paddingVertical: 4 }}>
              {f.log.slice(0, 15).map((l, i) => (
                <Row key={`${l.day}-${i}`} style={{ gap: 10, paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
                  <Sym name={l.by ? FUND_DESKS[l.by].icon : 'cash'} size={20} color={C.petrol} />
                  <View style={{ flex: 1 }}><T>{l.text}</T><T v="small">{date(l.day)}</T></View>
                  {l.pl === undefined ? null : <T v="num" c={tone(l.pl)}>{signedTl(l.pl)}</T>}
                </Row>
              ))}
            </Card>
          </Section>
        ) : null}
        <T v="small">Bugüne dek {tl(f.fees)} ücret ve prim ödedin. Ekibin düzeyi: {DESK[s.desk.level].name}. Yatırım masasını büyüttükçe daha az yanılırlar.</T>
        {f.exit?.all ? null : <ConfirmBtn label="Fonu kapat" confirm={`Her şey satılır, yaklaşık ${tl(total)} ${FUND_WAIT} gün sonra kasana geçer.`} onPress={() => void act((g) => callFund(g))} />}
      </Screen>
    </View>
  );
}

const HUE = { hazine: '#3568DC', borsa: '#2A9D8F', emtia: '#D9A021', tahta: '#7A4FC0' } as const;
const mood = (r: number, n: number) =>
  !n ? '“Acele yok, doğru fiyatı bekliyoruz.”' : r > 0.05 ? '“Bu ay eller havada. Yine de şımarmayalım.”' : r > 0 ? '“Küçük ama temiz kazanç. Devam.”' : r > -0.04 ? '“Piyasa yatay, biraz geri verdik. Panik yok.”' : '“Kötü bir ay. Zararı kesip savunmaya geçtik.”';

function Boss({ d, result }: { d: (typeof FUND_DESK_IDS)[number]; result?: number }) {
  const x = FUND_DESKS[d];
  return (
    <Card style={{ borderLeftWidth: 5, borderLeftColor: HUE[d] }}>
      <Row style={{ gap: 10 }}>
        <Sym name={x.icon} size={28} color={HUE[d]} />
        <View style={{ flex: 1 }}><T v="label">{x.boss}, {x.name}</T><T v="small">{x.note}</T></View>
        {result === undefined ? null : <T v="num" c={tone(result)}>{signedTl(result)}</T>}
      </Row>
    </Card>
  );
}
