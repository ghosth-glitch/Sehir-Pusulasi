import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { ASSETS, ASSET_IDS } from '@/game/data';
import { cancelLimit, setBuyPlan, setOrder } from '@/game/engine';
import { date, pct, price, signedPct, signedTl, tl } from '@/game/format';
import type { AssetId } from '@/game/types';
import { positionValue } from '@/game/wealth';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { quoteNow, quoteSign } from '@/ui/change';
import { Btn, Card, Row, Screen, Section, T } from '@/ui/kit';
import { TopBar } from '@/ui/TopBar';
import { C, tone } from '@/ui/theme';

function Line({ id, title, sub, onCancel, first }: { id: AssetId; title: string; sub: string; onCancel: () => void; first: boolean }) {
  return (
    <Row style={{ gap: 10, paddingVertical: 10, borderTopWidth: first ? 0 : 1, borderTopColor: C.line }}>
      <Pressable accessibilityRole="button" accessibilityLabel={ASSETS[id].name} onPress={() => router.push(`/varlik/${id}`)}><Art name={`varlik-${id}`} fallback={ASSETS[id].icon} size={44} /></Pressable>
      <View style={{ flex: 1 }}><T v="label">{title}</T><T v="small">{sub}</T></View>
      <Btn small kind="danger" label="Kaldır" onPress={onCancel} />
    </Row>
  );
}

export default function OrdersScreen() {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const guards = ASSET_IDS.filter((id) => { const p = s.positions[id]; return p && (p.stop || p.take || p.trail); });
  const empty = !guards.length && !s.limits.length && !s.plans.length;
  return (
    <View style={{ flex: 1 }}>
      <TopBar back="Emirler" />
      <Screen>
        {empty ? (
          <Card>
            <T v="label">Bekleyen emrin yok</T>
            <T>Emir, sen bakmazken de çalışır. Bir yatırımın sayfasını aç: zarar kes, kâr al, ucuzlayınca al ya da düzenli al seçeneklerinden birini kur.</T>
            <Btn small label="Piyasaya git" onPress={() => router.navigate('/piyasa')} />
          </Card>
        ) : null}
        {guards.length ? (
          <Section title="Kendiliğinden satışlar">
            <Card style={{ gap: 0, paddingVertical: 4 }}>
              {guards.map((id, i) => {
                const p = s.positions[id];
                if (!p) return null;
                const parts = [p.stop ? `zarar ${pct(p.stop, 0)}` : '', p.take ? `kâr ${pct(p.take, 0)}` : '', p.trail ? `zirveden ${pct(p.trail, 0)}` : ''].filter(Boolean).join(', ');
                return <Line key={id} id={id} first={i === 0} title={ASSETS[id].name} sub={`Sınır: ${parts}. Şu an ${signedPct(positionValue(s, id) / p.cost - 1)}`} onCancel={() => void act((g) => setOrder(g, id, { stop: undefined, take: undefined, trail: undefined }))} />;
              })}
            </Card>
          </Section>
        ) : null}
        {s.limits.length ? (
          <Section title="Fiyat bekleyenler">
            <Card style={{ gap: 0, paddingVertical: 4 }}>
              {s.limits.map((x, i) => (
                <Line key={x.id} id={x.asset} first={i === 0} title={`${ASSETS[x.asset].name} ${x.side === 'al' ? 'al' : 'sat'}: ${quoteSign(x.asset)}${price(x.price)}`} sub={`${x.side === 'al' ? tl(x.amount) : x.amount >= 1 ? 'Hepsi' : `Payın ${pct(x.amount, 0)} kadarı`}. Bugün ${quoteSign(x.asset)}${price(quoteNow(s, x.asset))}`} onCancel={() => void act((g) => cancelLimit(g, x.id))} />
              ))}
            </Card>
          </Section>
        ) : null}
        {s.plans.length ? (
          <Section title="Düzenli alımlar">
            <Card style={{ gap: 0, paddingVertical: 4 }}>
              {s.plans.map((x, i) => <Line key={x.asset} id={x.asset} first={i === 0} title={`${ASSETS[x.asset].name}: ${tl(x.amount)}`} sub={`${x.every === 7 ? 'Her hafta' : 'Her ay'}. Sıradaki alım ${date(x.next)}`} onCancel={() => void act((g) => setBuyPlan(g, x.asset, 0, 30))} />)}
            </Card>
          </Section>
        ) : null}
        {s.fills.length ? (
          <Section title="Çalışan emirler">
            <Card style={{ gap: 0, paddingVertical: 4 }}>
              {s.fills.slice(0, 25).map((x, i) => (
                <Row key={`${x.day}-${x.asset}-${i}`} style={{ gap: 10, paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}>
                  <View style={{ flex: 1 }}><T v="label">{ASSETS[x.asset].name}</T><T v="small">{x.kind.charAt(0).toLocaleUpperCase('tr-TR') + x.kind.slice(1)}, {date(x.day)}</T></View>
                  <View style={{ alignItems: 'flex-end' }}><T v="num">{tl(x.amount)}</T>{x.pl !== undefined ? <T v="small" c={tone(x.pl)}>{signedTl(x.pl)}</T> : null}</View>
                </Row>
              ))}
            </Card>
          </Section>
        ) : null}
      </Screen>
    </View>
  );
}
