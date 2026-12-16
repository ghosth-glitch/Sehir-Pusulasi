/**
 * Ölçek motoru: Likert tipi ölçeklerin puanlanması ve yorumlanması.
 *
 * Araştırmanın birincil/ikincil çıktıları (öz-yeterlilik, bakım yükü,
 * memnuniyet) bu motorla toplanır. Ölçek maddeleri `src/content/scales.ts`
 * içindedir. Geçerlik-güvenirliği yapılmış Türkçe ölçekler kullanılacaksa
 * yalnızca o dosya güncellenir (lisans/izin gerekliliklerine dikkat edin).
 */

export interface ScaleBand {
  min: number;
  max: number;
  label: string;
  tone: 'iyi' | 'orta' | 'dikkat';
  advice?: string;
}

export interface ScaleDefinition {
  id: string;
  title: string;
  description: string;
  /** Likert seçenekleri (değer sırasıyla) */
  options: { value: number; label: string }[];
  items: { text: string; reverse?: boolean }[];
  bands: ScaleBand[];
  /** Taslak madde uyarısı gösterilsin mi */
  draft?: boolean;
}

export function scoreScale(def: ScaleDefinition, answers: number[]): number {
  if (answers.length !== def.items.length) throw new Error('Tüm maddeler yanıtlanmalı');
  const values = def.options.map((o) => o.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  return answers.reduce((sum, a, i) => {
    if (a < min || a > max) throw new Error(`Geçersiz yanıt: ${a}`);
    return sum + (def.items[i].reverse ? max + min - a : a);
  }, 0);
}

export function scaleRange(def: ScaleDefinition): { min: number; max: number } {
  const values = def.options.map((o) => o.value);
  return { min: Math.min(...values) * def.items.length, max: Math.max(...values) * def.items.length };
}

export function interpret(def: ScaleDefinition, score: number): ScaleBand | undefined {
  return def.bands.find((b) => score >= b.min && score <= b.max);
}
