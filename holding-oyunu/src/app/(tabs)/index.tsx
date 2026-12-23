import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { advice } from '@/game/advice';
import { SECTORS, SECTOR_IDS } from '@/game/data';
import { forecastMonth } from '@/game/firm';
import { signedTl, tl } from '@/game/format';
import { GOALS } from '@/game/goals';
import { ProfitBars } from '@/ui/Chart';
import { Btn, Card, Row, Screen, Section, Sym, T } from '@/ui/kit';
import { Scene } from '@/ui/Scene';
import { C, tone } from '@/ui/theme';
import { useGameState } from '@/store';

export default function Companies() {
  const s = useGameState();
  const goal = GOALS.find((g) => !s.goals.includes(g.id));
  const last = s.ledger[s.ledger.length - 1];
  return (
    <Screen>
      {goal ? (
        <Row style={st.goal}>
          <Sym name="flag-checkered" size={26} color={C.petrol} />
          <View style={{ flex: 1 }}>
            <T v="label">{goal.title}</T>
            <T v="small">{goal.hint}</T>
          </View>
          <T v="num" c={C.petrol}>{s.goals.length}/{GOALS.length}</T>
        </Row>
      ) : null}

      <Section title={s.holdingName} aside={s.firms.length ? `${s.firms.length} şirket` : undefined}>
        {s.firms.length === 0 ? (
          <Card>
            <T>Henüz bir işletmen yok. Sermayene ve cesaretine uygun sektörü seç; ilk dükkânı bugün aç.</T>
          </Card>
        ) : null}
        {s.firms.map((f) => {
          const month = forecastMonth(s, f);
          const tip = advice(s, f);
          return (
            <Pressable key={f.id} accessibilityRole="button" accessibilityLabel={`${f.name} ayrıntıları`} onPress={() => router.push(`/sirket/${f.id}`)} style={({ pressed }) => [st.firm, pressed && { opacity: 0.9 }]}>
              <Scene sector={f.sector} stage={f.stage} name={f.name} day={s.day} running={f.closedDays === 0} exporting={Object.keys(f.exports).length > 0} gloomy={s.macro.regime === 'kriz'} />
              <View style={{ padding: 14, gap: 8 }}>
                <Row style={{ justifyContent: 'space-between', gap: 10 }}>
                  <View style={{ flexShrink: 1 }}>
                    <T v="label">{SECTORS[f.sector].stages[f.stage]}</T>
                    <T v="small">Aylık ciro {tl(month.revenue)}</T>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <T v="num" c={tone(month.profit)} style={{ fontSize: 22 }}>{signedTl(month.profit)}</T>
                    <T v="small">aylık kâr tahmini</T>
                  </View>
                </Row>
                <Row style={{ gap: 6 }}>
                  <Sym name={tip.bad ? 'alert-circle' : 'lightbulb-on-outline'} size={17} color={tip.bad ? C.down : C.petrol} />
                  <T v="small" c={tip.bad ? C.down : C.ink} style={{ flex: 1 }}>{tip.text}</T>
                </Row>
              </View>
            </Pressable>
          );
        })}
        {s.firms.length < SECTOR_IDS.length ? (
          <Btn label={s.firms.length ? 'Yeni sektöre gir' : 'İlk işletmeni aç'} icon="store-plus" kind={s.firms.length ? 'plain' : 'main'} onPress={() => router.push('/yeni')} />
        ) : null}
      </Section>

      {last ? (
        <Section title="Holding karnesi" aside="Son 24 ay">
          <Card>
            <ProfitBars data={s.ledger.slice(-24).map((m) => m.profit)} height={84} label="Aylık kâr ve zarar grafiği" />
            <Row style={{ justifyContent: 'space-between' }}>
              <Figure label="Geçen ay ciro" value={tl(last.revenue)} />
              <Figure label="İhracat" value={tl(last.exportRevenue)} />
              <Figure label="Kâr" value={signedTl(last.profit)} color={tone(last.profit)} />
              <Figure label="Vergi" value={tl(last.tax)} />
            </Row>
          </Card>
        </Section>
      ) : null}
    </Screen>
  );
}

const Figure = ({ label, value, color }: { label: string; value: string; color?: string }) => (
  <View style={{ flexShrink: 1 }}>
    <T v="small">{label}</T>
    <T v="num" c={color} numberOfLines={1}>{value}</T>
  </View>
);

const st = StyleSheet.create({
  goal: { gap: 12, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: C.line },
  firm: { backgroundColor: C.card, borderRadius: 10, overflow: 'hidden' },
});
