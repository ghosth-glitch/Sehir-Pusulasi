import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { advice } from '@/game/advice';
import { COUNTRIES, COUNTRY_IDS, EXPORT_STAGE, IPO_STAGE, MARKETING, SECTORS, STAGES, UPGRADES, UPGRADE_IDS } from '@/game/data';
import { enterCountry, goPublic, growFirm, IPO_SHARE, MIN_OWNERSHIP, sellFirm, tuneFirm, TUNING_RANGE, upgradeFirm, type FirmTuning } from '@/game/engine';
import {
  exportDemand, exportEntryCost, exportUnitPrice, firmValue, forecastMonth, materialIndex, maxLevel, monthlyWage, qualityTarget, brandTarget, moraleTarget,
  sectorDemand, stageUpCost, upgradeCost, workersNeeded,
} from '@/game/firm';
import { num, pct, signedPct, signedTl, tl } from '@/game/format';
import { useGame, useGameState } from '@/store';
import { ProfitBars } from '@/ui/Chart';
import { Btn, Card, ConfirmBtn, Meter, Row, Screen, Section, Stepper, Sym, T } from '@/ui/kit';
import { Scene } from '@/ui/Scene';
import { TopBar } from '@/ui/TopBar';
import { C, tone } from '@/ui/theme';

const trendNote = (now: number, target: number) => (target > now + 1.5 ? `${Math.round(target)} puana yükseliyor` : target < now - 1.5 ? `${Math.round(target)} puana iniyor` : 'dengede');

export default function FirmScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useGameState();
  const act = useGame((x) => x.act);
  const f = s.firms.find((x) => x.id === id);
  if (!f) return <Redirect href="/" />;

  const S = SECTORS[f.sector];
  const { cpi } = s.macro;
  const m = forecastMonth(s, f);
  const tip = advice(s, f);
  const next = STAGES[f.stage + 1];
  const growCost = stageUpCost(f, cpi);
  const mat = materialIndex(s, f.sector);
  const demand = sectorDemand(s, f.sector);
  const need = workersNeeded(f);
  const step = (key: keyof FirmTuning, by: number) => (dir: -1 | 1) => void act((g) => tuneFirm(g, f.id, { [key]: f[key] + dir * by }));
  const range = (key: keyof FirmTuning) => ({ canDown: f[key] > TUNING_RANGE[key][0] + 0.001, canUp: f[key] < TUNING_RANGE[key][1] - 0.001 });
  const costs: [string, number][] = [['Hammadde', m.material], ['Maaşlar', m.wages], ['Enerji', m.energy], ['Kira', m.rent], ['Reklam', m.marketing], ['Nakliye ve gümrük', m.logistics]];

  return (
    <View style={{ flex: 1 }}>
      <TopBar back={f.name} />
      <Screen>
        <View style={{ borderRadius: 10, overflow: 'hidden', backgroundColor: C.card }}>
          <Scene sector={f.sector} stage={f.stage} name={f.name} day={s.day} running={f.closedDays === 0} exporting={Object.keys(f.exports).length > 0} gloomy={s.macro.regime === 'kriz'} />
          <View style={{ padding: 14, gap: 8 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <T v="label">{S.stages[f.stage]}</T>
              <T v="small">Değeri {tl(firmValue(s, f))}</T>
            </Row>
            <Row style={{ gap: 6 }}>
              <Sym name={tip.bad ? 'alert-circle' : 'lightbulb-on-outline'} size={18} color={tip.bad ? C.down : C.petrol} />
              <T v="label" c={tip.bad ? C.down : C.ink} style={{ flex: 1 }}>{tip.text}</T>
            </Row>
          </View>
        </View>

        <Section title="Aylık tahmin" aside="Bugünkü kararlarla">
          <Card style={{ gap: 6 }}>
            <Line label={`Ciro · ${num(m.sold)} ${S.unit}`} value={tl(m.revenue)} strong />
            {costs.filter(([, v]) => v > 0).map(([label, v]) => (
              <View key={label} style={{ gap: 3 }}>
                <Line label={label} value={`−${tl(v)}`} />
                <View style={{ height: 4, width: `${Math.min(100, (v / Math.max(1, m.revenue)) * 100)}%`, backgroundColor: S.color, borderRadius: 2, opacity: 0.55 }} />
              </View>
            ))}
            <View style={st.sum}><Line label="Vergi öncesi kâr" value={signedTl(m.profit)} strong color={tone(m.profit)} /></View>
            <T v="small">
              Kapasite {num(m.capacity)}, talep {num(m.demand)} {S.unit}. Hammadde {signedPct(mat - 1, 0)}, sektör talebi {signedPct(demand - 1, 0)} (normale göre).
            </T>
            {f.profitHist.length > 1 ? <ProfitBars data={f.profitHist} height={56} label="Geçmiş aylık kârlar" /> : null}
          </Card>
        </Section>

        <Section title="Kararların">
          <Card>
            <Stepper label="Satış fiyatı" hint={`${tl(S.price * cpi * f.price)} / ${S.unit}, piyasaya göre`} value={`%${Math.round(f.price * 100)}`} {...range('price')} onStep={step('price', 0.05)} />
            <Stepper label="Kadro" hint={`${num(f.workers)} işçi, tam kadro ${num(need)}`} value={`%${Math.round(f.staffing * 100)}`} {...range('staffing')} onStep={step('staffing', 0.05)} />
            <Stepper label="Maaş" hint={`${tl(monthlyWage(f, cpi))} / kişi, piyasaya göre`} value={`%${Math.round(f.wage * 100)}`} {...range('wage')} onStep={step('wage', 0.05)} />
            <Stepper label="Reklam" hint={m.marketing > 0 ? `Ayda ${tl(m.marketing)}` : 'Marka gücü zamanla erir'} value={MARKETING[f.marketing].label} {...range('marketing')} onStep={step('marketing', 1)} />
            <Row style={{ gap: 12, alignItems: 'flex-start', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 12 }}>
              <Meter label="Kalite" value={f.quality} color={C.petrol} mark={next?.minQuality} note={trendNote(f.quality, qualityTarget(f))} />
              <Meter label="Marka" value={f.brand} color={S.color} note={trendNote(f.brand, brandTarget(f))} />
              <Meter label="Moral" value={f.morale} color={f.morale < 40 ? C.down : C.up} note={trendNote(f.morale, moraleTarget(f))} />
            </Row>
          </Card>
        </Section>

        {next ? (
          <Section title={`Sıradaki aşama: ${S.stages[f.stage + 1]}`}>
            <Card>
              <T>Kapasite yaklaşık {num(next.mult / STAGES[f.stage].mult, 0)} katına çıkar, kadro ve gider de büyür.{f.stage + 1 === EXPORT_STAGE ? ' İhracat kapısı açılır.' : ''}{f.stage + 1 === IPO_STAGE ? ' Halka arz hakkı gelir.' : ''}</T>
              <Check ok={f.quality >= next.minQuality} text={`Kalite en az ${next.minQuality} (şu an ${Math.floor(f.quality)})`} />
              <Check ok={s.cash >= growCost} text={`Kasada ${tl(growCost)}`} />
              <Btn label={`${tl(growCost)} yatır ve büyü`} icon="arrow-up-bold" disabled={s.cash < growCost || f.quality < next.minQuality} onPress={() => act((g) => growFirm(g, f.id))} />
            </Card>
          </Section>
        ) : null}

        <Section title="Geliştirmeler" aside={`Üst sınır ${maxLevel(f.stage)}. kademe`}>
          <Card>
            {UPGRADE_IDS.map((u) => {
              const cost = upgradeCost(f, u, cpi);
              const full = f.up[u] >= maxLevel(f.stage);
              return (
                <Row key={u} style={{ gap: 10 }}>
                  <Sym name={UPGRADES[u].icon} size={26} color={C.petrol} />
                  <View style={{ flex: 1 }}>
                    <T v="label">{UPGRADES[u].name} · {f.up[u]}</T>
                    <T v="small">{UPGRADES[u].desc}</T>
                  </View>
                  <Btn small label={full ? 'Dolu' : tl(cost)} disabled={full || s.cash < cost} onPress={() => act((g) => upgradeFirm(g, f.id, u))} style={{ minWidth: 88 }} />
                </Row>
              );
            })}
          </Card>
        </Section>

        <Section title="İhracat" aside={f.stage >= EXPORT_STAGE ? `Kur ₺${num(s.macro.fx, 2)}` : undefined}>
          <Card>
            {f.stage < EXPORT_STAGE ? (
              <Row style={{ gap: 10 }}>
                <Sym name="lock" color={C.muted} />
                <T style={{ flex: 1 }}>Fabrika kurunca açılır. İhracat dövizle ödenir: lira değer kaybettiğinde kazancınız artar.</T>
              </Row>
            ) : COUNTRY_IDS.map((c) => {
              const K = COUNTRIES[c];
              const pen = f.exports[c];
              const cost = exportEntryCost(f, c, cpi);
              const locked = f.stage < K.minStage ? `${STAGES[K.minStage].label} gerekir` : f.quality < K.minQuality ? `Kalite ${K.minQuality} ister` : null;
              return (
                <Row key={c} style={{ gap: 10 }}>
                  <T style={{ fontSize: 26, lineHeight: 32 }}>{K.flag}</T>
                  <View style={{ flex: 1 }}>
                    <T v="label">{K.name}</T>
                    <T v="small">
                      {pen
                        ? `Pazar payı ${pct(pen / 100, 0)}, ayda ${tl(Math.min(1, m.sold / Math.max(1, m.demand)) * exportDemand(s, f, c) * 30 * exportUnitPrice(s, f, c))}`
                        : `Satış fiyatı iç piyasanın ${signedPct(exportUnitPrice(s, f, c) / (S.price * cpi) - 1, 0)}, gümrük ${pct(K.tariff, 0)}`}
                    </T>
                  </View>
                  {pen ? <Sym name="check-circle" color={C.up} /> : <Btn small label={locked ?? tl(cost)} disabled={!!locked || s.cash < cost} onPress={() => act((g) => enterCountry(g, f.id, c))} style={{ minWidth: 88, maxWidth: 132 }} />}
                </Row>
              );
            })}
          </Card>
        </Section>

        <Section title="Ortaklık">
          <Card>
            <T>Payınız {pct(f.ownership, 0)}. {f.stage >= IPO_STAGE ? 'Halka arz nakit getirir ama kârın o kısmı artık ortakların olur. Ekonomi büyürken arz etmek daha kazançlıdır.' : `Halka arz “${STAGES[IPO_STAGE].label}” aşamasında açılır.`}</T>
            {f.stage >= IPO_STAGE ? (
              <Btn label={`%${IPO_SHARE * 100} payı halka arz et`} icon="bullhorn" kind="plain" disabled={f.ownership - IPO_SHARE < MIN_OWNERSHIP} onPress={() => act((g) => goPublic(g, f.id))} />
            ) : null}
            <ConfirmBtn label={`Şirketi ${tl(firmValue(s, f) * f.ownership * 0.95)} bedelle sat`} confirm="Şirket, çalışanları ve pazarlarıyla birlikte devredilecek. Geri alınamaz." onPress={() => { if (act((g) => sellFirm(g, f.id))) router.replace('/'); }} />
          </Card>
        </Section>
      </Screen>
    </View>
  );
}

const Line = ({ label, value, strong, color }: { label: string; value: string; strong?: boolean; color?: string }) => (
  <Row style={{ justifyContent: 'space-between' }}>
    <T v={strong ? 'label' : 'small'}>{label}</T>
    <T v="num" c={color} style={strong ? { fontSize: 20 } : { fontSize: 16 }}>{value}</T>
  </Row>
);
const Check = ({ ok, text }: { ok: boolean; text: string }) => (
  <Row style={{ gap: 8 }}>
    <Sym name={ok ? 'check-circle' : 'circle-outline'} color={ok ? C.up : C.muted} />
    <T v="label" c={ok ? C.ink : C.muted}>{text}</T>
  </Row>
);
const st = StyleSheet.create({ sum: { borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8, marginTop: 4 } });
