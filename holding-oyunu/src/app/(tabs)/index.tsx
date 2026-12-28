import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { advice } from '@/game/advice';
import { SECTORS, SECTOR_IDS } from '@/game/data';
import { WORK } from '@/game/fields';
import { forecastMonth } from '@/game/firm';
import { signedTl, tl } from '@/game/format';
import { goalReward, GOALS } from '@/game/goals';
import { fieldName, NATION, rightIncome, RIGHTS, runningFields } from '@/game/nations';
import { ProfitBars } from '@/ui/Chart';
import { Btn, Card, Row, Section, Sym, T } from '@/ui/kit';
import { GrowthBar } from '@/ui/Growth';
import { Scene } from '@/ui/Scene';
import { MonthStrip } from '@/ui/Report';
import { C, tone } from '@/ui/theme';
import { useGameState } from '@/store';
import { Art } from '@/ui/art';
import { GuideScreen, TutorialTarget } from '@/ui/Tutorial';

export default function Companies() {
  const s = useGameState();
  const goal = GOALS.find((g) => !s.goals.includes(g.id));
  const fields = runningFields(s);
  const last = s.ledger[s.ledger.length - 1];
  return (
    <GuideScreen>
      {goal ? (
        <Row style={st.goal}>
          <Sym name="flag-checkered" size={26} color={C.petrol} />
          <View style={{ flex: 1 }}>
            <T v="label">{goal.title}</T>
            <T v="small">{goal.hint}</T>
            {goal.reward ? <T v="small" c={C.up}>Ödülü {tl(goalReward(goal, s.macro.cpi))}</T> : null}
          </View>
          <T v="num" c={C.petrol}>{s.goals.length}/{GOALS.length}</T>
        </Row>
      ) : null}

      <Section title={s.holdingName} aside={s.firms.length ? `${s.firms.length} şirket` : undefined}>
        {s.firms.length === 0 ? (
          <Card>
            <Row style={{ gap: 12 }}>
              <Art name="olay-kira" size={132} fallback="store" />
              <T style={{ flex: 1 }}>Henüz bir işletmen yok. Sermayene ve cesaretine uygun sektörü seç; ilk dükkânı bugün aç.</T>
            </Row>
          </Card>
        ) : null}
        {s.firms.length + s.sites.length > 0 ? <Btn label={s.roof === null ? 'Yönetim merkezi' : 'Çatı holding: yönetim merkezi'} icon="view-dashboard" kind={s.roof === null ? 'plain' : 'main'} onPress={() => router.push('/yonetim')} /> : null}
        {s.firms.map((f, i) => {
          const month = forecastMonth(s, f);
          const tip = advice(s, f);
          return (
            <TutorialTarget key={f.id} id={i === 0 ? 'sirket-karti' : f.id}>
              <Pressable accessibilityRole="button" accessibilityLabel={`${f.name} ayrıntıları`} onPress={() => router.push(`/sirket/${f.id}`)} style={({ pressed }) => [st.firm, pressed && { opacity: 0.9 }]}>
                <Scene sector={f.sector} stage={f.stage} name={f.name} running={f.closedDays === 0} exporting={Object.keys(f.exports).length > 0} gloomy={s.macro.regime === 'kriz'} />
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
                  <GrowthBar s={s} f={f} profit={month.profit} />
                </View>
              </Pressable>
              <Row style={{ gap: 8, paddingTop: 8 }}>
                <Btn small label={`İçeri gir: ${SECTORS[f.sector].shop}`} icon="door-open" style={{ flex: 1 }} onPress={() => router.push(`/icerisi/${f.id}`)} />
                <Btn small label="Rapor" icon="chart-bar" kind="plain" onPress={() => router.push(`/rapor?id=${f.id}`)} />
              </Row>
            </TutorialTarget>
          );
        })}
        {fields.map((r) => {
          const profit = rightIncome(s, r) * s.macro.fx;
          return (
            <Pressable key={`saha-${r.id}`} accessibilityRole="button" accessibilityLabel={`${fieldName(r)} ayrıntıları`} onPress={() => router.push(`/saha/${r.id}`)}>
              <Card>
                <Row style={{ gap: 12 }}>
                  <Art name={WORK[r.kind].art} size={96} fallback={RIGHTS[r.kind].icon} />
                  <View style={{ flex: 1 }}><T v="label">{fieldName(r)}</T><T v="small">{NATION[r.to].flag} {NATION[r.to].name}</T><T v="num" c={tone(profit)}>{signedTl(profit)}</T><T v="small">aylık kâr</T></View>
                  <Sym name="chevron-right" size={22} color={C.muted} />
                </Row>
              </Card>
            </Pressable>
          );
        })}
        {s.firms.length ? <Btn label={s.sites.length ? `İnternet siteleri · ${s.sites.length}` : 'İnternet sitesi kur'} icon="web" kind="plain" onPress={() => router.push('/siteler')} /> : null}
        {s.firms.length < SECTOR_IDS.length ? (
          <TutorialTarget id="ilk-isletme"><Btn label={s.firms.length ? 'Yeni sektöre gir' : 'İlk işletmeni aç'} icon="store-plus" kind={s.firms.length ? 'plain' : 'main'} onPress={() => router.push('/yeni')} /></TutorialTarget>
        ) : null}
      </Section>

      {last ? (
        <Section title="Holding karnesi" aside="Son 24 ay">
          <Card>
            <ProfitBars data={s.ledger.slice(-24).map((m) => m.profit)} height={84} label="Aylık kâr ve zarar grafiği" />
          </Card>
          <MonthStrip last={last} prev={s.ledger[s.ledger.length - 2]} />
          <Btn label="İstatistikler" icon="chart-box-outline" kind="plain" onPress={() => router.push('/istatistik')} />
        </Section>
      ) : null}
    </GuideScreen>
  );
}

const st = StyleSheet.create({
  goal: { gap: 12, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: C.line },
  firm: { backgroundColor: C.card, borderRadius: 10, overflow: 'hidden' },
});
