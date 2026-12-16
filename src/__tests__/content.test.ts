import { EMERGENCIES } from '@/content/emergencies';
import { QUIZZES, VIDEOS } from '@/content/education';
import { GUIDES } from '@/content/guides';
import { isUrgent, searchContent } from '@/core/services/assistant';
import { migrate, STORE_VERSION } from '@/core/store/migrations';
import { assessWarning } from '@/domain/earlyWarning';

describe('içerik bütünlüğü', () => {
  it('kimlikler benzersizdir', () => {
    for (const list of [GUIDES, EMERGENCIES, QUIZZES, VIDEOS]) {
      const ids = list.map((x) => x.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('rehberlerin bağlı olduğu sınavlar mevcuttur', () => {
    const quizIds = new Set(QUIZZES.map((q) => q.id));
    for (const g of GUIDES) if (g.quizId) expect(quizIds.has(g.quizId)).toBe(true);
  });

  it('videoların bağlı olduğu rehberler mevcuttur', () => {
    const guideIds = new Set(GUIDES.map((g) => g.id));
    for (const v of VIDEOS) if (v.guideId) expect(guideIds.has(v.guideId)).toBe(true);
  });

  it('sınav cevap indeksleri geçerlidir', () => {
    for (const q of QUIZZES) for (const x of q.questions) expect(x.answer).toBeLessThan(x.options.length);
  });

  it('erken uyarı motorunun önerdiği tüm protokoller mevcuttur', () => {
    const ids = new Set([...EMERGENCIES.map((e) => e.id), 'cpr']);
    const all = assessWarning({
      apnea: true, cyanosis: true, decannulation: true, trachBlockSuspected: true, trachAirLeak: true, suctionIncreased: true,
      retractions: true, consciousness: 'zor_uyaniyor', seizureMinutes: 10, spo2: 80,
    }, { birthDate: undefined, respiratorySupport: ['trakeostomi'], feedingRoute: 'peg', seizurePlan: { hasSeizureHistory: true }, baseline: {} });
    for (const f of all.findings) if (f.protocolId) expect(ids.has(f.protocolId)).toBe(true);
  });
});

describe('bakım asistanı', () => {
  it('acil ifadeleri tanır', () => {
    expect(isUrgent('Çocuğum nefes almıyor')).toBe(true);
    expect(isUrgent('Kanül çıktı ne yapmalıyım')).toBe(true);
    expect(isUrgent('Mama saatini değiştirebilir miyim')).toBe(false);
  });

  it('ilgili rehberi bulur', () => {
    expect(searchContent('PEG butonu çıktı').slice(0, 2).map((s) => s.id)).toContain('tup-cikmasi');
    expect(searchContent('aspirasyon nasıl yapılır')[0].id).toBe('aspirasyon');
  });
});

describe('veri göçleri', () => {
  it('güncel sürümden göç veriyi değiştirmez', () => {
    const s = { medications: [{ id: 'x' }] };
    expect(migrate(s, STORE_VERSION)).toEqual(s);
  });
});
