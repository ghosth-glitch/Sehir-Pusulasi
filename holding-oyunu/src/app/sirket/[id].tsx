import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { advice } from '@/game/advice';
import { COUNTRIES, COUNTRY_IDS, EXPORT_STAGE, IPO_STAGE, MARKETING, SECTORS, STAGES, UPGRADES, UPGRADE_IDS } from '@/game/data';
import { bonusCost, bonusesLeft, enterCountry, fireManager, giveBonus, hireManager, setManagerAuto, goPublic, growFirm, maintainFirm, relabel, renewProducts, IPO_SHARE, MIN_OWNERSHIP, sellFirm, tuneFirm, TUNING_RANGE, upgradeFirm, type FirmTuning } from '@/game/engine';
import {
  exportDemand, exportEntryCost, exportUnitPrice, firmValue, forecastMonth, materialIndex, maxLevel, monthlyWage, qualityTarget, brandTarget, moraleTarget,
  sectorDemand, stageUpCost, upgradeCost, workersNeeded,
} from '@/game/firm';
import { isStale, maintainCost, renewCost } from '@/game/care';
import { fleetMonth } from '@/game/fleet';
import { managerCandidates, managerCost, marketShares, prestige, rivalFactor, SKILLS } from '@/game/people';
import { num, pct, signedPct, signedTl, tl } from '@/game/format';
import type { Firm } from '@/game/types';
import { upgradeDesc } from '@/game/wording';
import { useGame, useGameState } from '@/store';
import { ProfitBars } from '@/ui/Chart';
import { Btn, Card, ConfirmBtn, Meter, Row, Section, Stepper, Sym, T, Toggle } from '@/ui/kit';
import { GrowthBar, Habit } from '@/ui/Growth';
import { Scene } from '@/ui/Scene';
import { TopBar } from '@/ui/TopBar';
import { C, tone } from '@/ui/theme';
import { GuideScreen, TutorialTarget } from '@/ui/Tutorial';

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
  const boss = f.manager;
  const need = workersNeeded(f);
  const step = (key: keyof FirmTuning, by: number) => (dir: -1 | 1) => void act((g) => tuneFirm(g, f.id, { [key]: f[key] + dir * by }));
  const range = (key: keyof FirmTuning) => ({ canDown: !(boss?.auto && key !== 'wage') && f[key] > TUNING_RANGE[key][0] + 0.001, canUp: !(boss?.auto && key !== 'wage') && f[key] < TUNING_RANGE[key][1] - 0.001 });
  const costs: [string, number][] = [[S.input, m.material], ['Maaşlar', m.wages], ['Enerji', m.energy], ['Kira', m.rent], ['Reklam', m.marketing], [S.service ? 'Yurt dışı giderleri' : 'Nakliye ve gümrük', m.logistics], ['Müdür ve kilit ekip', m.management]];

  return (
    <View style={{ flex: 1 }}>
      <TopBar back={f.name} />
      <GuideScreen>
        <View style={{ borderRadius: 10, overflow: 'hidden', backgroundColor: C.card }}>
          <Scene sector={f.sector} stage={f.stage} name={f.name} running={f.closedDays === 0} exporting={Object.keys(f.exports).length > 0} gloomy={s.macro.regime === 'kriz'} />
          <View style={{ padding: 14, gap: 8 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <T v="label">{S.stages[f.stage]}</T>
              <T v="small">Değeri {tl(firmValue(s, f))}</T>
            </Row>
            <Row style={{ gap: 6 }}>
              <Sym name={tip.bad ? 'alert-circle' : 'lightbulb-on-outline'} size={18} color={tip.bad ? C.down : C.petrol} />
              <T v="label" c={tip.bad ? C.down : C.ink} style={{ flex: 1 }}>{tip.text}</T>
            </Row>
            <GrowthBar s={s} f={f} profit={m.profit} />
          </View>
        </View>

        <Row style={{ gap: 8 }}>
          <TutorialTarget id="iceri-gir" style={{ flex: 1 }}><Btn label={`İçeri gir: ${S.shop}`} icon="door-open" onPress={() => router.push(`/icerisi/${f.id}`)} /></TutorialTarget>
          <Btn label={S.plant} icon={f.stage < 1 ? 'lock' : S.service ? S.icon : 'factory'} kind="plain" disabled={f.stage < 1} style={{ flex: 1 }} onPress={() => router.push(`/icerisi/${f.id}?yer=uretim`)} />
        </Row>
        <Btn label="Günlük satış raporu ve öneriler" icon="chart-bar" kind="plain" onPress={() => router.push(`/rapor?id=${f.id}`)} />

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
              Kapasite {num(m.capacity)}, talep {num(m.demand)} {S.unit}. {S.input}: {signedPct(mat - 1, 0)}, sektör talebi {signedPct(demand - 1, 0)} (normale göre).
            </T>
            {f.profitHist.length > 1 ? <ProfitBars data={f.profitHist} height={56} label="Geçmiş aylık kârlar" /> : null}
          </Card>
        </Section>

        <Section title="Kararların">
          <Card>
            {boss?.auto ? <T v="small">Fiyat, kadro ve reklamı {boss.name} yönetiyor. Karışmak için aşağıdan yetkiyi geri alın.</T> : null}
            <TutorialTarget id="karar-fiyat"><Stepper label={S.priceName ?? 'Satış fiyatı'} hint={`${tl(S.price * cpi * f.price)} / ${S.unit}, piyasaya göre`} value={`%${Math.round(f.price * 100)}`} {...range('price')} onStep={step('price', 0.05)} /></TutorialTarget>
            <Stepper label="Kadro" hint={`${num(f.workers)} çalışan${f.rookies >= 1 ? `, ${num(f.rookies)} acemi` : ''}, tam kadro ${num(need)}`} value={`%${Math.round(f.staffing * 100)}`} {...range('staffing')} onStep={step('staffing', 0.05)} />
            <Stepper label="Maaş" hint={`${tl(monthlyWage(f, cpi))} / kişi, piyasaya göre`} value={`%${Math.round(f.wage * 100)}`} {...range('wage')} onStep={step('wage', 0.05)} />
            <TutorialTarget id="karar-reklam"><Stepper label="Reklam" hint={m.marketing > 0 ? `Ayda ${tl(m.marketing)}` : 'Marka gücü zamanla erir'} value={MARKETING[f.marketing].label} {...range('marketing')} onStep={step('marketing', 1)} /></TutorialTarget>
            <Btn small kind="plain" icon="gift" label={bonusesLeft(s, f) > 0 ? `İkramiye ver · ${tl(bonusCost(s, f))} · yılda ${bonusesLeft(s, f)} hak` : 'Bu yılın iki ikramiyesi verildi'} disabled={bonusesLeft(s, f) <= 0 || s.cash < bonusCost(s, f)} onPress={() => act((g) => giveBonus(g, f.id))} />
            {f.slump > 0 ? <T v="small" c={C.down}>Motivasyon düştü: işler %12 yavaş, kendiliğinden {f.slump} günde geçer.</T> : f.cheer > 0 ? <T v="small" c={C.up}>İkramiyenin neşesi {f.cheer} gün daha sürer.</T> : null}
            <Row style={{ gap: 12, alignItems: 'flex-start', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 12 }}>
              <Meter label="Kalite" value={f.quality} color={C.petrol} mark={next?.minQuality} note={trendNote(f.quality, qualityTarget(f, s.day))} />
              <Meter label="Marka" value={f.brand} color={S.color} note={trendNote(f.brand, brandTarget(f, prestige(s)))} />
              <Meter label="Moral" value={f.morale} color={f.morale < 40 ? C.down : C.up} note={trendNote(f.morale, moraleTarget(f))} />
            </Row>
          </Card>
        </Section>

        <Section title="İşletmenin hâli">
          <Card>
            <Habit s={s} f={f} />
            <Row style={{ gap: 12, alignItems: 'flex-start' }}>
              <Meter label="Bakım" value={f.cond} color={f.cond < 50 ? C.down : C.petrol} note={f.cond < 40 ? 'Arıza kapıda' : f.cond < 70 ? 'İşler yavaşladı' : 'Sorunsuz çalışıyor'} />
              <Meter label={S.service ? 'Hizmet yeniliği' : 'Ürün yeniliği'} value={f.fresh} color={f.fresh < 50 ? C.down : S.color} note={f.fresh < 70 ? 'Müşteri sıkılıyor' : 'İlgi canlı'} />
            </Row>
            <Row style={{ gap: 8 }}>
              <Btn small kind="plain" style={{ flex: 1 }} label={f.cond > 95 ? 'Bakım yeni' : `Bakım · ${tl(maintainCost(f, cpi))}`} disabled={f.cond > 95 || s.cash < maintainCost(f, cpi)} onPress={() => act((g) => maintainFirm(g, f.id))} />
              <Btn small kind="plain" style={{ flex: 1 }} label={f.fresh > 95 ? S.service ? 'Hizmet yeni' : 'Ürünler yeni' : `Yenile · ${tl(renewCost(f, cpi))}`} disabled={f.fresh > 95 || s.cash < renewCost(f, cpi)} onPress={() => act((g) => renewProducts(g, f.id))} />
            </Row>
            {isStale(f) ? (
              <>
                <T>Fiyat ve maaşların enflasyonun gerisinde: fiyat %{Math.round(f.price * 100)}, maaş %{Math.round(f.wage * 100)}.</T>
                <Btn label="Fiyatları ve maaşları güncelle" icon="tag-edit" onPress={() => act((g) => relabel(g, f.id))} />
              </>
            ) : <T v="small">Enflasyon {pct(s.macro.inflation)}: etiketin ve maaşların her gün biraz geride kalır, arada güncelle.</T>}
          </Card>
        </Section>

        {f.sector === 'lojistik' ? <Btn label={f.fleet.length ? `Filo · ayda ${signedTl(fleetMonth(s, f).profit)}` : 'Filo kur: araç al ya da kirala'} icon={f.stage >= 4 ? 'airplane' : 'truck'} onPress={() => router.push(`/filo/${f.id}`)} /> : null}
        <Btn label={`Ekip ve işe alım${f.team.length ? ` · ${f.team.length}/4 kilit eleman` : ''}`} icon="account-group" kind="plain" onPress={() => router.push(`/ekip/${f.id}`)} />

        <Section title="Rakipler" aside="İç pazar payı">
          <Card style={{ gap: 10 }}>
            {marketShares(s, f).map((r) => (
              <View key={r.name} style={{ gap: 3 }}>
                <Row style={{ justifyContent: 'space-between', gap: 8 }}>
                  <T v={r.me ? 'label' : 'body'} numberOfLines={1} style={{ flexShrink: 1 }}>{r.name}</T>
                  <T v="num" style={{ fontSize: 16 }}>{r.share < 0.001 ? '<%0,1' : pct(r.share, r.share < 0.1 ? 1 : 0)}</T>
                </Row>
                <View style={{ height: 6, borderRadius: 3, backgroundColor: C.soft }}>
                  <View style={{ height: 6, borderRadius: 3, width: `${Math.max(1, r.share * 100)}%`, backgroundColor: r.me ? S.color : C.line }} />
                </View>
                {r.note ? <T v="small" c={C.down}>{r.note}</T> : null}
              </View>
            ))}
            <T v="small">{Math.abs(rivalFactor(s, f.sector) - 1) < 0.005 ? 'Rakipler şu an talebinizi etkilemiyor.' : `Rakiplerin hamleleri talebinizi şu an ${signedPct(rivalFactor(s, f.sector) - 1, 0)} etkiliyor.`} Firmaların tamamı hayalîdir.</T>
            <Btn small kind="plain" label="Rakibini satın al" onPress={() => router.push('/grup')} />
          </Card>
        </Section>

        <ManagerSection firm={f} />

        {next ? (
          <Section title={`Sıradaki aşama: ${S.stages[f.stage + 1]}`}>
            <Card>
              <T>Kapasite yaklaşık {num(next.mult / STAGES[f.stage].mult, 0)} katına çıkar, kadro ve gider de büyür.{f.stage + 1 === EXPORT_STAGE ? ' Dünyaya açılırsın.' : ''}{f.stage + 1 === IPO_STAGE ? ' Halka arz hakkı gelir.' : ''}</T>
              <Check ok={f.quality >= next.minQuality} text={`Kalite en az ${next.minQuality} (şu an ${num(Math.floor(f.quality * 10) / 10, 1)})`} />
              <Check ok={s.cash >= growCost} text={`Kasada ${tl(growCost)}`} />
              <Btn label={`${tl(growCost)} yatır ve büyü`} icon="arrow-up-bold" disabled={s.cash < growCost || f.quality < next.minQuality} onPress={() => { if (act((g) => growFirm(g, f.id)) && f.sector === 'lojistik') router.push(`/filo/${f.id}?tur=${f.stage + 1 >= 4 ? 'hava' : 'kara'}`); }} />
            </Card>
          </Section>
        ) : null}

        <Section title="Geliştirmeler" aside={`Üst sınır ${maxLevel(f.stage)}. kademe`}>
          <Card>
            {UPGRADE_IDS.map((u) => {
              const cost = upgradeCost(f, u, cpi);
              const full = f.up[u] >= maxLevel(f.stage);
              return (
                <TutorialTarget key={u} id={u}><Row style={{ gap: 10 }}>
                  <Sym name={UPGRADES[u].icon} size={26} color={C.petrol} />
                  <View style={{ flex: 1 }}>
                    <T v="label">{UPGRADES[u].name} · {f.up[u]}</T>
                    <T v="small">{upgradeDesc(f.sector, u)}</T>
                  </View>
                  <Btn small label={full ? 'Dolu' : tl(cost)} disabled={full || s.cash < cost} onPress={() => act((g) => upgradeFirm(g, f.id, u))} style={{ minWidth: 88 }} />
                </Row></TutorialTarget>
              );
            })}
          </Card>
        </Section>

        <Section title={S.abroad.label} aside={f.stage >= EXPORT_STAGE ? `Kur ₺${num(s.macro.fx, 2)}` : undefined}>
          <Card>
            {f.stage < EXPORT_STAGE ? (
              <Row style={{ gap: 10 }}>
                <Sym name="lock" color={C.muted} />
                <T style={{ flex: 1 }}>“{S.stages[EXPORT_STAGE]}” aşamasında açılır. Yurt dışı geliri dövizledir: lira değer kaybettiğinde kazancınız artar.</T>
              </Row>
            ) : COUNTRY_IDS.map((c) => {
              const K = COUNTRIES[c];
              const pen = f.exports[c];
              const cost = exportEntryCost(f, c, cpi);
              const locked = f.stage < K.minStage ? `${K.minStage + 1}. aşama gerekir` : f.quality < K.minQuality ? `Kalite ${K.minQuality} ister` : null;
              return (
                <Row key={c} style={{ gap: 10 }}>
                  <T style={{ fontSize: 26, lineHeight: 32 }}>{K.flag}</T>
                  <View style={{ flex: 1 }}>
                    <T v="label">{K.name}</T>
                    <T v="small">
                      {pen
                        ? `Pazar payı ${pct(pen / 100, 0)}, ayda ${tl(Math.min(1, m.sold / Math.max(1, m.demand)) * exportDemand(s, f, c) * 30 * exportUnitPrice(s, f, c))}`
                        : `Satış fiyatı iç piyasanın ${signedPct(exportUnitPrice(s, f, c) / (S.price * cpi) - 1, 0)}, ${S.service ? 'yerel vergi' : 'gümrük'} ${pct(K.tariff, 0)}`}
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
            <T>Payınız {pct(f.ownership, 0)}. {f.stage >= IPO_STAGE ? 'Halka arz nakit getirir ama kârın o kısmı artık ortakların olur. Ekonomi büyürken arz etmek daha kazançlıdır.' : `Halka arz “${S.stages[IPO_STAGE]}” aşamasında açılır.`}</T>
            {f.stage >= IPO_STAGE ? (
              <Btn label={`%${IPO_SHARE * 100} payı halka arz et`} icon="bullhorn" kind="plain" disabled={f.ownership - IPO_SHARE < MIN_OWNERSHIP} onPress={() => act((g) => goPublic(g, f.id))} />
            ) : null}
            <ConfirmBtn label={`Şirketi ${tl(firmValue(s, f) * f.ownership * 0.95)} bedelle sat`} confirm="Şirket, çalışanları ve pazarlarıyla birlikte devredilecek. Geri alınamaz." onPress={() => { if (act((g) => sellFirm(g, f.id))) router.replace('/'); }} />
          </Card>
        </Section>
      </GuideScreen>
    </View>
  );
}

function ManagerSection({ firm: f }: { firm: Firm }) {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const { cpi } = s.macro;
  const m = f.manager;
  return (
    <Section title="Genel müdür" aside={m ? `Ayda ${tl(managerCost(f, m, cpi))}` : undefined}>
      <Card>
        {m ? (
          <>
            <Row style={{ gap: 10 }}>
              <Sym name={SKILLS[m.skill].icon} size={28} color={C.petrol} />
              <View style={{ flex: 1 }}>
                <T v="label">{m.name}</T>
                <T v="small">{SKILLS[m.skill].name} · {m.level}. seviye · {SKILLS[m.skill].effect(m.level)}</T>
              </View>
            </Row>
            <Toggle label="Yetki ver" hint="Fiyat, kadro ve reklamı müdür ayarlar" value={m.auto} onChange={(v) => void act((g) => setManagerAuto(g, f.id, v))} />
            <ConfirmBtn label="Görevden al" confirm="Bir aylık maaşı kadar tazminat ödenecek." onPress={() => act((g) => fireManager(g, f.id))} />
          </>
        ) : (
          <>
            <T>Müdür, günlük kararları sizin yerinize verir. Karşılığında maaş alır; ilk ay peşindir.</T>
            {managerCandidates(s, f).map((c) => (
              <Row key={c.skill} style={{ gap: 10 }}>
                <Sym name={SKILLS[c.skill].icon} size={26} color={C.petrol} />
                <View style={{ flex: 1 }}>
                  <T v="label">{c.name}</T>
                  <T v="small">{SKILLS[c.skill].name} · {SKILLS[c.skill].effect(c.level)} · ayda {tl(managerCost(f, c, cpi))}</T>
                </View>
                <Btn small label="İşe al" disabled={s.cash < managerCost(f, c, cpi)} onPress={() => act((g) => hireManager(g, f.id, c.skill))} />
              </Row>
            ))}
            <T v="small">Adaylar her çeyrekte yenilenir.</T>
          </>
        )}
      </Card>
    </Section>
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
