import { SECTORS, STAGES } from './data';
import { firmDay, materialIndex, stageUpCost, workersNeeded } from './firm';
import type { Firm, GameState } from './types';

/** Şirketin şu anki en önemli meselesini tek cümleyle söyler */
export function advice(s: GameState, f: Firm): { text: string; bad: boolean } {
  if (f.closedDays > 0) return { text: `${SECTORS[f.sector].service ? 'Kapılar' : 'Üretim'} ${f.closedDays} gün daha kapalı. Kira ve maaş işlemeye devam ediyor.`, bad: true };
  const { flow } = firmDay(s, f, 1, true);
  const spare = SECTORS[f.sector].service ? 'Kapasite ekleyin' : 'Makine alın';
  if (f.workers < workersNeeded(f) * f.staffing * 0.85) return { text: 'Yeni ekip işe başlıyor; tempo birkaç güne toparlanır.', bad: false };
  if (f.cond < 40) return { text: SECTORS[f.sector].service ? 'Donanım eskidi. Bakım yaptırmazsan işler her an durabilir.' : 'Makineler alarm veriyor. Bakım yaptırmazsan her an durabilir.', bad: true };
  if (f.slump > 0) return { text: 'Ekibin motivasyonu düştü, işler yavaş. İkramiye düşün.', bad: true };
  if (!f.manager?.auto && f.price < f.priceGoal * 0.93) return { text: 'Fiyatların enflasyonun gerisinde kaldı. Güncelle.', bad: true };
  if (f.fresh < 45) return { text: SECTORS[f.sector].service ? 'Hizmetin eskidi, müşteri sıkıldı. Yenile.' : 'Ürünlerin eskidi, müşteri sıkıldı. Ürün yenile.', bad: true };
  const next = STAGES[f.stage + 1];
  if (next && f.quality >= next.minQuality && s.cash >= stageUpCost(f, s.macro.cpi)) return { text: 'Büyümeye hazırsınız: kalite de para da yeterli.', bad: false };
  if (flow.sold < flow.demand * 0.93) {
    return f.staffing < 1
      ? { text: 'Talebe yetişemiyorsunuz. Kadroyu artırın.', bad: false }
      : { text: `Talep kapasiteyi aşıyor. ${spare} ya da fiyatı yükseltin.`, bad: false };
  }
  const mat = materialIndex(s, f.sector);
  if (flow.profit < 0) {
    return mat > 1.15
      ? { text: `Zarardasınız: ${SECTORS[f.sector].input.toLocaleLowerCase('tr-TR')} normalin %${Math.round((mat - 1) * 100)} üstünde.`, bad: true }
      : { text: 'Zarardasınız. Boş oturan kadroyu azaltın, fiyatı ve reklamı gözden geçirin.', bad: true };
  }
  if (flow.demand < flow.capacity * 0.7 && f.staffing > 0.8) return { text: 'Kapasitenin çoğu boş. Reklamı artırın ya da kadroyu küçültün.', bad: false };
  if (next && f.quality < next.minQuality) return { text: `Büyümek için kaliteyi ${next.minQuality} puana çıkarın: Ar-Ge yatırımı yapın.`, bad: false };
  return { text: SECTORS[f.sector].note, bad: false };
}
