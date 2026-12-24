import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { SECTORS } from '@/game/data';
import { buyStake, sellStake, setPlan } from '@/game/engine';
import { pct, signedPct, tl, usd } from '@/game/format';
import { approvalOdds, CONTROL, groupValue, monthlyShare, PLANS, rivalPrice, sectorOf, shareOf, stakePrice, STEPS, subValue } from '@/game/group';
import type { Rich, SectorId, Sub, SubPlan } from '@/game/types';
import { useGame, useGameState } from '@/store';
import { LineChart } from '@/ui/Chart';
import { Btn, Card, ConfirmBtn, Row, Screen, Section, Sym, T } from '@/ui/kit';
import { Chips } from '@/ui/News';
import { TopBar } from '@/ui/TopBar';
import { C, tone } from '@/ui/theme';

const PLAN_CHIPS = (Object.keys(PLANS) as SubPlan[]).map((id) => ({ id, label: PLANS[id].name }));
const PAGE = 12;

export default function GroupScreen() {
  const { ad } = useLocalSearchParams<{ ad?: string }>();
  const s = useGameState();
  const act = useGame((x) => x.act);
  const [open, setOpen] = useState<string | null>(ad ?? null);
  const [field, setField] = useState('Hepsi');
  const [shown, setShown] = useState(PAGE);
  const controlled = s.group.filter((x) => x.share >= CONTROL).length;
  const monthly = s.group.reduce((n, x) => n + monthlyShare(s, x), 0);
  // Ucuzdan pahalıya: ilk ortaklık listenin altından başlar
  const market = [...s.rich.tr].reverse().filter((r) => field === 'Hepsi' || r.field === field).sort((a, b) => (a.name === ad ? -1 : b.name === ad ? 1 : 0));
  const fields = ['Hepsi', ...new Set(s.rich.tr.map((r) => r.field))].map((x) => ({ id: x, label: x }));
  const sectors = [...new Set(s.firms.map((f) => f.sector))];
  return (
    <View style={{ flex: 1 }}>
      <TopBar back="Holding grubu" />
      <Screen>
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <View><T v="small">Grubun değeri</T><T v="big">{tl(groupValue(s))}</T></View>
            <View style={{ alignItems: 'flex-end' }}><T v="small">Aylık kâr payı</T><T v="big">{tl(monthly)}</T></View>
          </Row>
          <T>{s.group.length === 0 ? '%25 ile ortak olursun, %50 ile yönetimi alırsın. Tamamını alınca şirket senin kuruluşun olur ve listeden çıkar.' : `${s.group.length} şirkette payın var, ${controlled} tanesini sen yönetiyorsun.`}</T>
          <T v="small">Yönettiğin kuruluş, aynı sektördeki işletmenin talebini %4 artırır.</T>
        </Card>

        {s.deals.map((d) => (
          <Card key={d.name}>
            <Row style={{ gap: 10 }}>
              <Sym name="gavel" size={26} color={C.petrol} />
              <View style={{ flex: 1 }}><T v="label">{d.name}: kurul inceliyor</T><T v="small">%{Math.round(d.share * 100)} pay için {tl(d.price)} bloke. En geç {d.due - s.day} gün içinde karar çıkar; ret olursa para geri döner.</T></View>
            </Row>
          </Card>
        ))}

        {s.group.length ? (
          <Section title="Şirketlerin">
            {[...s.group].sort((a, b) => b.worth * b.share - a.worth * a.share).map((x) => <SubCard key={x.id} x={x} />)}
          </Section>
        ) : null}

        {sectors.map((sec) => <Rivals key={sec} sector={sec} />)}

        <Section title="Türkiye 100’den ortaklık" aside="Ucuzdan pahalıya">
          <Chips items={fields} value={field} onChange={(f) => { setField(f); setShown(PAGE); }} />
          <Card style={{ padding: 0, gap: 0 }}>
            {market.slice(0, shown).map((r, i) => <Target key={r.name} r={r} first={i === 0} open={open === r.name} onToggle={() => setOpen(open === r.name ? null : r.name)} onBuy={(to) => act((g) => buyStake(g, r.name, to))} />)}
          </Card>
          {market.length > shown ? <Btn kind="plain" label="Daha büyük şirketler" onPress={() => setShown((n) => n + PAGE)} /> : null}
        </Section>
        <T v="small">Şirketlerin tamamı hayal ürünüdür. Satarken alıcı {pct(0.07, 0)} indirim ister.</T>
      </Screen>
    </View>
  );
}

function SubCard({ x }: { x: Sub }) {
  const s = useGameState();
  const act = useGame((g) => g.act);
  const value = subValue(s, x);
  const boss = x.share >= CONTROL;
  const sector = sectorOf(x.field);
  const next = STEPS.find((p) => p > x.share);
  const price = next ? stakePrice(s, x, next) : 0;
  const waiting = s.deals.length > 0;
  return (
    <Card>
      <Row style={{ justifyContent: 'space-between', gap: 8 }}>
        <View style={{ flex: 1 }}><T v="label">{x.name}</T><T v="small">{x.field} · payın %{Math.round(x.share * 100)}{x.share >= 1 ? ' · kuruluşun' : boss ? ' · yönetim sende' : ''}</T></View>
        <View style={{ alignItems: 'flex-end' }}><T v="num" style={{ fontSize: 20 }}>{tl(value)}</T><T v="small" c={tone(value + x.paid - x.cost)}>{signedPct((value + x.paid) / x.cost - 1, 0)}</T></View>
      </Row>
      {x.hist.length > 2 ? <LineChart data={x.hist} height={44} color={tone(x.hist[x.hist.length - 1] - x.hist[0])} label={`${x.name} değeri`} /> : null}
      <T v="small">Ayda yaklaşık {tl(monthlyShare(s, x))} kâr payı, bugüne dek {tl(x.paid)}.{sector && boss ? ` ${SECTORS[sector].name} işletmelerine destek veriyor.` : ''}</T>
      {boss ? (
        <>
          <Chips items={PLAN_CHIPS} value={x.plan} onChange={(p) => void act((g) => setPlan(g, x.id, p))} />
          <T v="small">{PLANS[x.plan].note}</T>
        </>
      ) : null}
      {next ? <Btn label={`Payını %${next * 100} yap · ${tl(price)}`} disabled={s.cash < price || waiting} onPress={() => act((g) => buyStake(g, x.name, next))} /> : null}
      <ConfirmBtn label="Payını sat" confirm={`Kasana ${tl(value)} girecek.`} disabled={s.deals.some((d) => d.name === x.name)} onPress={() => act((g) => sellStake(g, x.id))} />
    </Card>
  );
}

function Rivals({ sector }: { sector: SectorId }) {
  const s = useGameState();
  const act = useGame((g) => g.act);
  const S = SECTORS[sector];
  return (
    <Section title={`${S.name}: rakibini satın al`}>
      <Card>
        <T v="small">Rakibin tamamı alınır, üç yıl boyunca yerine kimse gelmez. Kurul onayı olasılığı {pct(approvalOdds(s, S.name), 0)}.</T>
        {s.rivals[sector].map((r) => {
          const price = rivalPrice(s, sector, r);
          const gone = r.goneUntil !== null;
          return (
            <Row key={r.name} style={{ gap: 10 }}>
              <View style={{ flex: 1 }}><T v="label">{r.name}</T><T v="small">{gone ? (shareOf(s, r.name) ? 'Artık senin' : 'Piyasadan çekildi') : tl(price)}</T></View>
              {gone ? null : <Btn small label="Teklif ver" disabled={s.cash < price || s.deals.length > 0} onPress={() => act((g) => buyStake(g, r.name, 1, sector))} />}
            </Row>
          );
        })}
      </Card>
    </Section>
  );
}

function Target({ r, first, open, onToggle, onBuy }: { r: Rich; first: boolean; open: boolean; onToggle: () => void; onBuy: (to: number) => void }) {
  const s = useGameState();
  const own = shareOf(s, r.name);
  return (
    <View style={{ borderTopWidth: first ? 0 : 1, borderTopColor: C.line, backgroundColor: open ? C.soft : undefined }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={onToggle} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 54, paddingHorizontal: 14, paddingVertical: 8 }}>
        <View style={{ flex: 1 }}><T v="label">{r.name}</T><T v="small">{r.field}{own ? ` · payın %${Math.round(own * 100)}` : ''}</T></View>
        <T v="num">{usd(r.worth)}</T>
        <Sym name={open ? 'chevron-up' : 'chevron-down'} size={20} color={C.muted} />
      </Pressable>
      {open ? (
        <View style={{ paddingHorizontal: 14, paddingBottom: 12, gap: 8 }}>
          {STEPS.filter((p) => p > own).map((p) => {
            const price = stakePrice(s, r, p);
            return (
              <Row key={p} style={{ gap: 10 }}>
                <View style={{ flex: 1 }}><T v="label">{p >= 1 ? 'Tamamı' : `%${p * 100}`}: {tl(price)}</T><T v="small">{p >= CONTROL ? `Kurul onayı ${pct(approvalOdds(s, r.field), 0)}` : 'Onay gerekmez, kâr payı alırsın'}</T></View>
                <Btn small label={p >= CONTROL ? 'Teklif ver' : 'Ortak ol'} disabled={s.cash < price || (p >= CONTROL && s.deals.length > 0)} onPress={() => onBuy(p)} />
              </Row>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
