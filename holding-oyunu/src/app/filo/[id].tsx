import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { SECTORS } from '@/game/data';
import { buyVehicles, dropVehicles } from '@/game/engine';
import { fleetMonth, fleetValue, leaseFee, loadFactor, MODELS, MODEL_IDS, slotsOf, usedSlots, vehicleMonth, vehiclePrice, vehicleValue, type Model } from '@/game/fleet';
import { num, pct, signedTl, tl, usd } from '@/game/format';
import type { VehicleId } from '@/game/types';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { Btn, Card, Row, Screen, Section, Sym, T } from '@/ui/kit';
import { Chips } from '@/ui/News';
import { TopBar } from '@/ui/TopBar';
import { C, tone } from '@/ui/theme';

const COUNTS = ['1', '5', '20', '100'];

export default function FleetScreen() {
  const { id, tur } = useLocalSearchParams<{ id: string; tur?: string }>();
  const s = useGameState();
  const [kind, setKind] = useState<Model['kind']>(tur === 'hava' ? 'hava' : 'kara');
  const [count, setCount] = useState('1');
  const f = s.firms.find((x) => x.id === id);
  if (!f || f.sector !== 'lojistik') return <Redirect href="/" />;
  const m = fleetMonth(s, f);
  const slots = slotsOf(f, kind);
  const room = slots - usedSlots(f, kind);
  const n = Math.max(1, Math.min(Number(count), Math.max(1, room)));
  return (
    <View style={{ flex: 1 }}>
      <TopBar back={`${f.name} filosu`} />
      <Screen>
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <View><T v="small">Filonun aylık kârı</T><T v="big" c={tone(m.profit)}>{signedTl(m.profit)}</T></View>
            <View style={{ alignItems: 'flex-end' }}><T v="small">Araçların değeri</T><T v="big">{tl(fleetValue(s, f))}</T></View>
          </Row>
          <T v="small">Petrol varili ${num(s.assets.petrol.price, 1)}. Mazot ve uçak yakıtı doğrudan buna bağlıdır.</T>
        </Card>
        <Chips items={[{ id: 'kara', label: 'Kamyon ve tır' }, { id: 'hava', label: 'Kargo uçağı' }]} value={kind} onChange={setKind} />
        {f.fleet.some((v) => MODELS[v.model].kind === kind) ? (
          <Section title="Filondakiler" aside={`${num(usedSlots(f, kind))} / ${num(slots)}`}>
            {f.fleet.filter((v) => MODELS[v.model].kind === kind).map((v) => <Owned key={`${v.model}-${v.leased}`} firm={f.id} model={v.model} leased={v.leased} />)}
          </Section>
        ) : null}
        <Section title={kind === 'kara' ? 'Araç al ya da kirala' : 'Uçak al ya da kirala'} aside={slots ? `${num(room)} yer boş` : undefined}>
          {slots === 0 ? <Card><Row style={{ gap: 10 }}><Sym name="lock" color={C.muted} /><T style={{ flex: 1 }}>Uçaklar “{SECTORS.lojistik.stages[4]}” aşamasında açılır.</T></Row></Card> : (
            <Chips items={COUNTS.filter((x) => x === '1' || Number(x) <= slots).map((x) => ({ id: x, label: `${x} adet` }))} value={count} onChange={setCount} />
          )}
          {MODEL_IDS.filter((x) => MODELS[x].kind === kind).map((x) => <Offer key={x} firm={f.id} model={x} n={n} room={room} />)}
        </Section>
        <T v="small">Bugünkü doluluk {pct(loadFactor(s, f, kind), 0)}. Marka ve ekonomi güçlendikçe artar. Marka adları kurgusaldır.</T>
      </Screen>
    </View>
  );
}

const price = (s: ReturnType<typeof useGameState>, id: VehicleId) => (MODELS[id].kind === 'hava' ? usd(vehiclePrice(s, id) / s.macro.fx) : tl(vehiclePrice(s, id)));

function Offer({ firm, model, n, room }: { firm: string; model: VehicleId; n: number; room: number }) {
  const s = useGameState();
  const act = useGame((g) => g.act);
  const f = s.firms.find((x) => x.id === firm);
  if (!f) return null;
  const M = MODELS[model];
  const locked = f.stage < M.minStage;
  const own = vehicleMonth(s, f, { model, leased: false, born: s.day });
  const rent = vehicleMonth(s, f, { model, leased: true, born: s.day });
  const total = vehiclePrice(s, model) * n;
  const first = leaseFee(s, model) * 2 * n;
  return (
    <Card>
      <Row style={{ gap: 12 }}>
        <Art name={`varlik-arac_${model}`} size={84} fallback={M.kind === 'kara' ? 'truck' : 'airplane'} />
        <View style={{ flex: 1 }}><T v="title">{M.name}</T><T v="small">{M.note}</T><T v="label">{num(M.tons, M.tons < 10 ? 1 : 0)} ton · {price(s, model)}</T></View>
      </Row>
      <Row style={{ gap: 8 }}>
        {([['Alırsan ayda', own.profit], ['Kiralarsan ayda', rent.profit]] as const).map(([k, v]) => (
          <View key={k} style={{ flex: 1 }}><T v="small">{k}</T><T v="num" c={tone(v)}>{signedTl(v)}</T></View>
        ))}
      </Row>
      {locked ? <T v="small" c={C.down}>“{SECTORS.lojistik.stages[M.minStage]}” aşamasında açılır.</T> : (
        <Row style={{ gap: 8 }}>
          <Btn small style={{ flex: 1 }} label={`${n} al · ${tl(total)}`} disabled={room < n || s.cash < total} onPress={() => act((g) => buyVehicles(g, firm, model, n, false))} />
          <Btn small kind="plain" style={{ flex: 1 }} label={`${n} kirala · ${tl(first)}`} disabled={room < n || s.cash < first} onPress={() => act((g) => buyVehicles(g, firm, model, n, true))} />
        </Row>
      )}
    </Card>
  );
}

function Owned({ firm, model, leased }: { firm: string; model: VehicleId; leased: boolean }) {
  const s = useGameState();
  const act = useGame((g) => g.act);
  const f = s.firms.find((x) => x.id === firm);
  const v = f?.fleet.find((x) => x.model === model && x.leased === leased);
  if (!f || !v) return null;
  const m = vehicleMonth(s, f, v);
  return (
    <Card>
      <Row style={{ gap: 12 }}>
        <Art name={`varlik-arac_${model}`} size={56} fallback="truck" still />
        <View style={{ flex: 1 }}><T v="label">{num(v.n)} × {MODELS[model].name}</T><T v="small">{leased ? `Kiralık, ayda ${tl(m.lease * v.n)}` : `Ortalama ${num((s.day - v.born) / 360, 1)} yaşında, değeri ${tl(vehicleValue(s, v))}`}</T></View>
        <T v="num" c={tone(m.profit)}>{signedTl(m.profit * v.n)}</T>
      </Row>
      <Row style={{ gap: 8 }}>
        <Btn small kind="plain" style={{ flex: 1 }} label={leased ? '1 iade et' : '1 sat'} onPress={() => act((g) => dropVehicles(g, firm, model, 1, leased))} />
        {v.n > 1 ? <Btn small kind="plain" style={{ flex: 1 }} label={leased ? 'Hepsini iade et' : 'Hepsini sat'} onPress={() => act((g) => dropVehicles(g, firm, model, v.n, leased))} /> : null}
      </Row>
    </Card>
  );
}
