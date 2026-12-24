import { CAMPAIGN_IDS, COUNTRY_IDS, SECTOR_IDS, STAGES, UPGRADE_IDS } from '@/game/data';
import { advanceDay, answerChoice, borrow, createGame, enterCountry, giveBonus, growFirm, maintainFirm, openFirm, relabel, renewProducts, repay, startCampaign, tuneFirm, upgradeFirm, type Result } from '@/game/engine';
import { branchCost, campaignCost, forecastMonth, setupCost, stageUpCost, storeUpCost, upgradeCost } from '@/game/firm';
import { salesTips } from '@/game/sales';
import type { Firm, GameState, SectorId } from '@/game/types';
import { creditLimit, loanRate } from '@/game/wealth';

/** Makul oynayan bir oyuncu: denge testi ve ayarı için */
export function playBot(seed: number, sector: SectorId, years: number, onYear?: (s: GameState) => void): GameState {
  let s: GameState = { ...createGame('Bot', 'Bot Holding', seed), tutorial: null };
  const take = (r: Result) => {
    if (r.ok) s = r.state;
    return r.ok;
  };
  take(openFirm(s, sector, 'İlk'));

  const tune = (id: string, cur: Firm) => {
    let best = cur;
    let bestProfit = -Infinity;
    for (const marketing of [2, 3]) {
      for (const price of [0.85, 0.95, 1.05, 1.15, 1.3]) {
        for (const staffing of [0.45, 0.6, 0.8, 1]) {
          const f = { ...cur, campaign: null, marketing, price, staffing, workers: Math.round(cur.workers * (staffing / cur.staffing)) };
          const p = forecastMonth(s, f).profit;
          if (p > bestProfit) {
            bestProfit = p;
            best = f;
          }
        }
      }
    }
    take(tuneFirm(s, id, { marketing: best.marketing, price: best.price, staffing: best.staffing, wage: 1 }));
  };

  for (let d = 1; d <= years * 360 && !s.bankrupt; d++) {
    if (s.yearReport) s = { ...s, yearReport: null };
    s = advanceDay(s);
    if (s.pending) take(answerChoice(s, s.pending.id === 'saadet' ? 1 : s.cash > s.pending.amount * 2 ? 0 : 1));
    if (d % 360 === 0) onYear?.(s);
    if (d % 30 !== 10) continue;

    for (const { id } of s.firms) {
      const cur = () => s.firms.find((f) => f.id === id) as Firm;
      if (cur().slump > 0) take(giveBonus(s, id));
      if (cur().cond < 70) take(maintainFirm(s, id));
      if (cur().fresh < 70) take(renewProducts(s, id));
      tune(id, cur());
      const reserve = setupCost(cur().sector, cur().stage, s.macro.cpi) * 0.08;
      const next = STAGES[cur().stage + 1];
      if (next && cur().quality >= next.minQuality) {
        const need = stageUpCost(cur(), s.macro.cpi) + reserve;
        const room = creditLimit(s) * 0.6 - s.loan;
        if (s.cash < need && s.cash + room >= need && loanRate(s) < 0.45) take(borrow(s, need - s.cash));
        if (s.cash >= need) take(growFirm(s, id));
      } else {
        for (const up of ['arge', ...UPGRADE_IDS] as const) {
          if ((up === 'arge' || !next || (up === 'makine' && cur().last.demand > cur().last.capacity)) && s.cash > upgradeCost(cur(), up, s.macro.cpi) + reserve) take(upgradeFirm(s, id, up));
        }
      }
      // Mağaza ve şube: oyunun kendi önerisine uyar ama asıl hedefi olan büyümeyi geciktirmez
      const goal = stageUpCost(cur(), s.macro.cpi) * 0.1;
      for (const tip of salesTips(s, cur())) {
        const price = tip.id === 'magaza' ? storeUpCost(cur(), s.macro.cpi) : tip.id === 'sube' ? branchCost(cur(), s.macro.cpi) : Infinity;
        if (price < goal && price + reserve < s.cash && tip.action) take(tip.action.run(s));
      }
      if (cur().last.demand < cur().last.capacity * 0.75) {
        const pick = CAMPAIGN_IDS.find((k) => k !== 'uzunmesai' && s.cash > campaignCost(cur(), k, s.macro.cpi) + reserve * 3 && !((cur().cooldowns[k] ?? 0) > s.day));
        if (pick) take(startCampaign(s, id, pick));
      }
      for (const c of COUNTRY_IDS) if (s.cash > reserve * 4) take(enterCountry(s, id, c));
    }
    if (s.loan > 0 && s.cash > 0) take(repay(s, s.cash * 0.3));
    if (s.firms[0]?.stage >= 4) {
      for (const x of SECTOR_IDS) if (s.cash > setupCost(x, 0, s.macro.cpi) * 5) take(openFirm(s, x, x));
    }
  }
  return s;
}

/** Ayar çekmeyen sıradan oyuncu: uyarı çıkınca günceller, bakım yapar, parası yetince büyür. Aşama atladığı günleri döndürür */
export function casualBot(seed: number, sector: SectorId, days: number): { ups: number[]; state: GameState } {
  let s: GameState = { ...createGame('Bot', 'Bot Holding', seed), tutorial: null };
  const take = (r: Result) => {
    if (r.ok) s = r.state;
    return r.ok;
  };
  take(openFirm(s, sector, 'İlk'));
  const ups: number[] = [];
  for (let d = 1; d <= days && !s.bankrupt; d++) {
    if (s.yearReport) s = { ...s, yearReport: null };
    s = advanceDay(s);
    if (s.pending) take(answerChoice(s, s.cash > s.pending.amount * 2 ? 0 : 1));
    if (d % 30 !== 5) continue;
    const { id } = s.firms[0];
    if (d === 5) take(tuneFirm(s, id, { marketing: 2 }));
    take(relabel(s, id));
    if (s.firms[0].slump > 0) take(giveBonus(s, id));
    if (s.firms[0].cond < 70) take(maintainFirm(s, id));
    if (s.firms[0].fresh < 70) take(renewProducts(s, id));
    if (s.cash > stageUpCost(s.firms[0], s.macro.cpi) * 1.06 && take(growFirm(s, id))) ups.push(d);
  }
  return { ups, state: s };
}
