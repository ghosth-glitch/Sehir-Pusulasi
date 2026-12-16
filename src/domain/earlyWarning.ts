/**
 * "Çocuğum Kötüleşiyor mu?" erken uyarı motoru.
 *
 * Kural tabanlı, açıklanabilir bir değerlendirme yapar: her bulgu bir seviye
 * (yeşil/sarı/kırmızı) ve gerekçe üretir; genel seviye en yüksek bulgudur.
 * Eşikler çocuğun "normal hali" (baseline) ile kişiselleştirilir.
 *
 * ÖNEMLİ: Eşik değerleri klinik ekip tarafından onaylanmalıdır. Değerler
 * `WarningConfig` ile dışarıdan değiştirilebilir; yapay zekâ modeli ileride
 * eklendiğinde bu motor güvenlik tabanı (safety net) olarak kalmalıdır.
 */
import type {
  Baseline,
  ChildProfile,
  WarningFinding,
  WarningInput,
  WarningLevel,
  WarningResult,
} from './types';

export interface WarningConfig {
  /** Olağan satürasyon bilinmiyorsa varsayılan */
  defaultUsualSpo2: number;
  /** Kırmızı satürasyon eşiği bilinmiyorsa varsayılan */
  defaultRedSpo2: number;
  /** Olağandan bu kadar puan düşüş sarı uyarıdır */
  spo2YellowDrop: number;
  /** Solunum sayısında olağana göre sarı / kırmızı artış oranı */
  respYellowRatio: number;
  respRedRatio: number;
  feverC: number;
  hypothermiaC: number;
  /** Nöbet süresi (dk) bu değere ulaşınca kırmızı (profilde plan yoksa) */
  seizureRedMinutes: number;
  /** Bu sayıda veya daha fazla sarı bulgu olursa kırmızıya yükselt */
  escalateYellowCount: number;
}

export const DEFAULT_WARNING_CONFIG: WarningConfig = {
  defaultUsualSpo2: 95,
  defaultRedSpo2: 90,
  spo2YellowDrop: 3,
  respYellowRatio: 1.2,
  respRedRatio: 1.5,
  feverC: 38,
  hypothermiaC: 36,
  seizureRedMinutes: 5,
  escalateYellowCount: 3,
};

/** Yaşa göre üst solunum sayısı sınırı (dakikada), baseline yoksa kullanılır. */
export function respRateUpperLimitForAge(ageMonths: number | undefined): number {
  if (ageMonths === undefined) return 30;
  if (ageMonths < 12) return 53;
  if (ageMonths < 36) return 37;
  if (ageMonths < 72) return 28;
  if (ageMonths < 144) return 25;
  return 20;
}

export function ageInMonths(birthDate: string | undefined, now: Date = new Date()): number | undefined {
  if (!birthDate) return undefined;
  const b = new Date(birthDate);
  if (Number.isNaN(b.getTime())) return undefined;
  return (now.getFullYear() - b.getFullYear()) * 12 + (now.getMonth() - b.getMonth());
}

const LEVEL_RANK: Record<WarningLevel, number> = { yesil: 0, sari: 1, kirmizi: 2 };

export function maxLevel(a: WarningLevel, b: WarningLevel): WarningLevel {
  return LEVEL_RANK[a] >= LEVEL_RANK[b] ? a : b;
}

type ProfileLike = Pick<ChildProfile, 'birthDate' | 'respiratorySupport' | 'feedingRoute' | 'seizurePlan'> & {
  baseline: Baseline;
};

export function assessWarning(
  input: WarningInput,
  profile?: ProfileLike,
  config: WarningConfig = DEFAULT_WARNING_CONFIG,
  now: Date = new Date(),
): WarningResult {
  const f: WarningFinding[] = [];
  const baseline = profile?.baseline ?? {};
  const hasTrach = profile?.respiratorySupport.includes('trakeostomi') ?? false;
  const hasDevice =
    (profile?.respiratorySupport.length ?? 0) > 0 ||
    profile?.feedingRoute === 'ng' ||
    profile?.feedingRoute === 'peg' ||
    profile?.feedingRoute === 'nj';

  // --- Hayatı tehdit eden bulgular -----------------------------------------
  if (input.consciousness === 'yanitsiz') {
    f.push({ code: 'yanitsiz', level: 'kirmizi', message: 'Çocuk yanıt vermiyor.', protocolId: 'cpr' });
  }
  if (input.apnea) {
    f.push({ code: 'apne', level: 'kirmizi', message: 'Nefesi duruyor.', protocolId: 'cpr' });
  }
  if (input.cyanosis) {
    f.push({ code: 'morarma', level: 'kirmizi', message: 'Dudakları/yüzü morarıyor.', protocolId: 'desaturasyon' });
  }
  if (input.decannulation) {
    f.push({ code: 'kanul_cikti', level: 'kirmizi', message: 'Kanül yerinden çıktı.', protocolId: 'kanul-cikmasi' });
  }
  if (input.trachBlockSuspected) {
    f.push({
      code: 'trakeostomi_tikanma',
      level: 'kirmizi',
      message: 'Kanül tıkanmış olabilir.',
      protocolId: 'trakeostomi-tikanmasi',
    });
  }

  // --- Satürasyon ----------------------------------------------------------
  if (input.spo2 !== undefined) {
    const usual = baseline.usualSpo2 ?? config.defaultUsualSpo2;
    const red = baseline.redSpo2 ?? config.defaultRedSpo2;
    if (input.spo2 < red) {
      f.push({
        code: 'spo2_kritik',
        level: 'kirmizi',
        message: `Oksijen %${input.spo2} — çok düşük (%${red} altı).`,
        protocolId: 'desaturasyon',
      });
    } else if (input.spo2 <= usual - config.spo2YellowDrop) {
      f.push({
        code: 'spo2_dusuk',
        level: 'sari',
        message: `Oksijen %${input.spo2} — her zamankinden (%${usual}) düşük.`,
        protocolId: 'desaturasyon',
      });
    }
  }

  // --- Solunum sayısı ------------------------------------------------------
  if (input.respRate !== undefined) {
    if (baseline.usualRespRate) {
      if (input.respRate >= baseline.usualRespRate * config.respRedRatio) {
        f.push({
          code: 'solunum_cok_hizli',
          level: 'kirmizi',
          message: `Dakikada ${input.respRate} nefes — her zamankinden (${baseline.usualRespRate}) çok hızlı.`,
        });
      } else if (input.respRate >= baseline.usualRespRate * config.respYellowRatio) {
        f.push({
          code: 'solunum_hizli',
          level: 'sari',
          message: `Dakikada ${input.respRate} nefes — her zamankinden (${baseline.usualRespRate}) hızlı.`,
        });
      }
    } else {
      const upper = respRateUpperLimitForAge(ageInMonths(profile?.birthDate, now));
      if (input.respRate > upper * 1.3) {
        f.push({ code: 'solunum_cok_hizli', level: 'kirmizi', message: `Dakikada ${input.respRate} nefes — yaşına göre çok hızlı.` });
      } else if (input.respRate > upper) {
        f.push({ code: 'solunum_hizli', level: 'sari', message: `Dakikada ${input.respRate} nefes — yaşına göre hızlı.` });
      }
    }
  }

  if (input.heartRate !== undefined && baseline.usualHeartRate) {
    if (input.heartRate >= baseline.usualHeartRate * 1.3) {
      f.push({ code: 'nabiz_yuksek', level: 'sari', message: `Nabız ${input.heartRate} — her zamankinden yüksek.` });
    }
  }

  if (input.retractions) {
    f.push({ code: 'cekilme', level: 'sari', message: 'Nefes alırken göğsü içe çekiliyor (zorlanıyor).', protocolId: 'desaturasyon' });
  }

  // --- Trakeostomi / sekresyon ---------------------------------------------
  if (input.trachAirLeak) {
    f.push({
      code: 'hava_kacagi',
      level: 'sari',
      message: 'Kanülün kenarından hava kaçıyor.',
      protocolId: hasTrach ? 'trakeostomi-tikanmasi' : undefined,
    });
  }
  if (input.suctionIncreased) {
    f.push({ code: 'aspirasyon_artti', level: 'sari', message: 'Her zamankinden sık balgam çekmek gerekiyor.', protocolId: 'siddetli-sekresyon' });
  }
  if (input.secretionChange) {
    f.push({ code: 'sekresyon_degisti', level: 'sari', message: 'Balgamın rengi, kıvamı veya kokusu değişti.' });
  }

  // --- Beslenme / sıvı -----------------------------------------------------
  if (input.feedingIntolerance) {
    f.push({ code: 'beslenme_intolerans', level: 'sari', message: 'Beslenmeyi kaldıramıyor (kusma, karın şişliği, öksürük).' });
  }
  if (input.reducedUrine) {
    f.push({ code: 'idrar_azaldi', level: 'sari', message: 'Daha az çiş yapıyor — susuz kalmış olabilir.' });
  }

  // --- Bilinç / nöbet ------------------------------------------------------
  if (input.consciousness === 'zor_uyaniyor') {
    f.push({ code: 'bilinc_degisti', level: 'kirmizi', message: 'Zor uyanıyor.', protocolId: 'bilinc-degisikligi' });
  } else if (input.consciousness === 'uykuya_egilim') {
    f.push({ code: 'uykuya_egilim', level: 'sari', message: 'Her zamankinden uykulu.', protocolId: 'bilinc-degisikligi' });
  }

  if (input.seizureMinutes !== undefined && input.seizureMinutes > 0) {
    const redAfter = profile?.seizurePlan.callEmergencyAfterMinutes ?? config.seizureRedMinutes;
    if (input.seizureMinutes >= redAfter) {
      f.push({
        code: 'uzamis_nobet',
        level: 'kirmizi',
        message: `Nöbet ${input.seizureMinutes} dakika sürdü (${redAfter} dk üstü acildir).`,
        protocolId: 'nobet',
      });
    } else {
      f.push({ code: 'nobet', level: 'sari', message: 'Nöbet geçirdi — nöbet planınızı uygulayın.', protocolId: 'nobet' });
    }
  }

  // --- Ateş ----------------------------------------------------------------
  if (input.temperature !== undefined) {
    if (input.temperature >= config.feverC) {
      f.push({
        code: hasDevice ? 'ates_cihaz' : 'ates',
        level: 'sari',
        message: hasDevice
          ? `Ateş ${input.temperature}°C — sağlık ekibinize haber verin.`
          : `Ateş ${input.temperature}°C.`,
      });
    } else if (input.temperature < config.hypothermiaC) {
      f.push({ code: 'dusuk_isi', level: 'sari', message: `Vücut ısısı düşük (${input.temperature}°C).` });
    }
  }

  // --- Aile sezgisi --------------------------------------------------------
  if (input.parentConcern) {
    f.push({
      code: 'aile_sezgisi',
      level: 'sari',
      message: 'İçinize sinmiyor — bu his her zaman ciddiye alınır.',
    });
  }

  let level: WarningLevel = f.reduce<WarningLevel>((acc, x) => maxLevel(acc, x.level), 'yesil');
  const yellowCount = f.filter((x) => x.level === 'sari').length;
  if (level === 'sari' && yellowCount >= config.escalateYellowCount) {
    level = 'kirmizi';
    f.push({
      code: 'coklu_bulgu',
      level: 'kirmizi',
      message: `${yellowCount} uyarı belirtisi aynı anda var.`,
    });
  }

  return { level, findings: f, actions: actionsFor(level, f) };
}

export function actionsFor(level: WarningLevel, findings: WarningFinding[] = []): string[] {
  if (level === 'kirmizi') {
    const a = ['112’yi hemen arayın (Acil Bilgi Ekranı otomatik açılır).'];
    if (findings.some((x) => x.protocolId === 'cpr')) a.push('Tepki vermiyor ve normal nefes almıyorsa kalp masajına (CPR) başlayın.');
    const protocols = Array.from(new Set(findings.map((x) => x.protocolId).filter(Boolean)));
    if (protocols.length) a.push('Aşağıdaki adımları açın ve uygulayın.');
    a.push('Çocuğunuzun yanından ayrılmayın; yanınızdaki birinden yardım isteyin.');
    return a;
  }
  if (level === 'sari') {
    return [
      '15–30 dakika içinde oksijen, nefes ve ateşi yeniden ölçün.',
      'Gerekirse balgamını çekin, pozisyonunu değiştirin, cihaz bağlantılarına bakın.',
      'Sağlık ekibinizi arayın ya da uygulamadan yazın.',
      'Kötüleşirse 112’yi arayın.',
    ];
  }
  return ['Her zamanki bakımınıza devam edin.', 'Hatırlatıcılarınızı takip edin.'];
}

export const LEVEL_LABEL: Record<WarningLevel, string> = {
  yesil: 'İyi görünüyor',
  sari: 'Dikkat — yakından izleyin',
  kirmizi: 'ACİL — hemen yardım alın',
};
