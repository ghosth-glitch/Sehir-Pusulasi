import { assessWarning, respRateUpperLimitForAge } from '@/domain/earlyWarning';
import type { ChildProfile } from '@/domain/types';

const profile: Pick<ChildProfile, 'birthDate' | 'respiratorySupport' | 'feedingRoute' | 'seizurePlan' | 'baseline'> = {
  birthDate: new Date(2022, 0, 1).toISOString(),
  respiratorySupport: ['trakeostomi'],
  feedingRoute: 'peg',
  seizurePlan: { hasSeizureHistory: true, callEmergencyAfterMinutes: 5 },
  baseline: { usualSpo2: 96, redSpo2: 90, usualRespRate: 24 },
};
const now = new Date(2026, 11, 16);

describe('erken uyarı motoru', () => {
  it('bulgu yoksa yeşil döner', () => {
    const r = assessWarning({ spo2: 96, respRate: 24, consciousness: 'olagan' }, profile, undefined, now);
    expect(r.level).toBe('yesil');
    expect(r.findings).toHaveLength(0);
  });

  it('kişisel kırmızı eşiğin altındaki satürasyon kırmızıdır', () => {
    const r = assessWarning({ spo2: 88 }, profile, undefined, now);
    expect(r.level).toBe('kirmizi');
    expect(r.findings[0].protocolId).toBe('desaturasyon');
  });

  it('olağandan 3 puan düşük satürasyon sarıdır', () => {
    expect(assessWarning({ spo2: 93 }, profile, undefined, now).level).toBe('sari');
    expect(assessWarning({ spo2: 94 }, profile, undefined, now).level).toBe('yesil');
  });

  it('solunum sayısı olağana göre değerlendirilir', () => {
    expect(assessWarning({ respRate: 29 }, profile, undefined, now).level).toBe('sari'); // >= 24*1.2
    expect(assessWarning({ respRate: 36 }, profile, undefined, now).level).toBe('kirmizi'); // >= 24*1.5
  });

  it('baseline yoksa yaşa göre üst sınır kullanılır', () => {
    const p = { ...profile, baseline: {} };
    expect(respRateUpperLimitForAge(48)).toBe(28);
    expect(assessWarning({ respRate: 30 }, p, undefined, now).level).toBe('sari');
  });

  it('apne, morarma, yanıtsızlık, kanül çıkması ve tıkanma her zaman kırmızıdır', () => {
    for (const input of [{ apnea: true }, { cyanosis: true }, { consciousness: 'yanitsiz' as const }, { decannulation: true }, { trachBlockSuspected: true }]) {
      expect(assessWarning(input, profile, undefined, now).level).toBe('kirmizi');
    }
  });

  it('yanıtsızlıkta CPR protokolü önerilir', () => {
    const r = assessWarning({ consciousness: 'yanitsiz' }, profile, undefined, now);
    expect(r.actions.join(' ')).toMatch(/CPR/);
  });

  it('nöbet süresi plandaki eşiğe ulaşınca kırmızıdır', () => {
    expect(assessWarning({ seizureMinutes: 2 }, profile, undefined, now).level).toBe('sari');
    expect(assessWarning({ seizureMinutes: 5 }, profile, undefined, now).level).toBe('kirmizi');
  });

  it('ateş + cihaz ilişkili risk ayrı kodla bildirilir', () => {
    const r = assessWarning({ temperature: 38.4 }, profile, undefined, now);
    expect(r.level).toBe('sari');
    expect(r.findings[0].code).toBe('ates_cihaz');
  });

  it('ailenin "normalden farklı" hissi asla yeşil kalmaz', () => {
    expect(assessWarning({ parentConcern: true }, profile, undefined, now).level).toBe('sari');
  });

  it('3 veya daha fazla sarı bulgu kırmızıya yükseltilir', () => {
    const r = assessWarning({ suctionIncreased: true, feedingIntolerance: true, reducedUrine: true }, profile, undefined, now);
    expect(r.level).toBe('kirmizi');
    expect(r.findings.some((f) => f.code === 'coklu_bulgu')).toBe(true);
  });

  it('profil olmadan da güvenli varsayılanlarla çalışır', () => {
    expect(assessWarning({ spo2: 89 }).level).toBe('kirmizi');
    expect(assessWarning({ spo2: 97 }).level).toBe('yesil');
  });
});
