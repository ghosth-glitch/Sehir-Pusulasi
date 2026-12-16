/**
 * Raporlar: sağlık ekibi için PDF özeti ve araştırma için anonim veri dışa aktarımı.
 */
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { CONTENT_META } from '@/content/meta';
import { getScale } from '@/content/scales';
import { LEVEL_LABEL } from '@/domain/earlyWarning';
import { within30Days } from '@/domain/followUp';
import { medicationErrorStats } from '@/domain/medication';
import { addDays, formatDate, formatDateTime } from '@/domain/time';
import type { VitalKind } from '@/domain/types';
import type { AppState } from '../store';
import { emergencySummary } from './emergency';

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);

export const VITAL_LABEL: Record<VitalKind, string> = {
  spo2: 'Satürasyon (%)',
  nabiz: 'Nabız (/dk)',
  solunum: 'Solunum (/dk)',
  ates: 'Ateş (°C)',
  aspirasyon: 'Aspirasyon (sayı)',
  oksijen: 'Oksijen (saat)',
  ventilator: 'Ventilatör/BiPAP (saat)',
  disari_cikis: 'Dışkılama/idrar',
  uyku: 'Uyku (saat)',
  nobet: 'Nöbet (dk)',
  pozisyon: 'Pozisyon',
};

export interface ResearchSummary {
  participantCode?: string;
  periodDays: number;
  medication: ReturnType<typeof medicationErrorStats>;
  erVisits: number;
  readmissions30d: number;
  emergencyEvents: { total: number; success: number };
  assessments: Record<string, number>;
  scales: { scaleId: string; at: string; score: number }[];
  quizzes: { quizId: string; at: string; score: number; total: number; phase: string }[];
  satisfaction?: number;
}

export function buildResearchSummary(s: AppState, days = 30): ResearchSummary {
  const to = new Date();
  const from = addDays(to, -days);
  const assessments: Record<string, number> = { yesil: 0, sari: 0, kirmizi: 0 };
  for (const a of s.assessments) if (new Date(a.at) >= from) assessments[a.result.level]++;
  const emergency = s.outcomes.filter((o) => o.kind === 'acil_durum_yonetimi');
  const lastSat = [...s.scaleResponses].reverse().find((r) => r.scaleId === 'memnuniyet');
  return {
    participantCode: s.settings.participantCode,
    periodDays: days,
    medication: medicationErrorStats(s.doseLogs, from, to),
    erVisits: s.outcomes.filter((o) => o.kind === 'acil_basvuru' && new Date(o.at) >= from).length,
    readmissions30d: s.outcomes.filter((o) => o.kind === 'yeniden_yatis' && within30Days(s.profile?.dischargeDate, o.at)).length,
    emergencyEvents: { total: emergency.length, success: emergency.filter((o) => o.success).length },
    assessments,
    scales: s.scaleResponses.map((r) => ({ scaleId: r.scaleId, at: r.at, score: r.score })),
    quizzes: s.quizAttempts.map((q) => ({ quizId: q.quizId, at: q.at, score: q.score, total: q.total, phase: q.phase })),
    satisfaction: lastSat?.score,
  };
}

function vitalTable(s: AppState, days: number): string {
  const from = addDays(new Date(), -days);
  const kinds: VitalKind[] = ['spo2', 'solunum', 'nabiz', 'ates', 'aspirasyon', 'oksijen', 'ventilator', 'uyku', 'nobet'];
  const rows = kinds
    .map((k) => {
      const v = s.vitals.filter((x) => x.kind === k && x.value !== undefined && new Date(x.at) >= from).map((x) => x.value as number);
      if (!v.length) return '';
      const avg = v.reduce((a, b) => a + b, 0) / v.length;
      return `<tr><td>${VITAL_LABEL[k]}</td><td>${v.length}</td><td>${Math.min(...v)}</td><td>${avg.toFixed(1)}</td><td>${Math.max(...v)}</td></tr>`;
    })
    .join('');
  return rows
    ? `<table><tr><th>Parametre</th><th>Kayıt</th><th>En düşük</th><th>Ortalama</th><th>En yüksek</th></tr>${rows}</table>`
    : '<p>Bu dönemde izlem kaydı yok.</p>';
}

export function buildReportHtml(s: AppState, days = 7): string {
  const p = s.profile;
  const r = buildResearchSummary(s, days);
  const meds = s.medications
    .filter((m) => m.active)
    .map((m) => `<tr><td>${esc(m.name)}</td><td>${esc(m.dose)}</td><td>${esc(m.route.toUpperCase())}</td><td>${esc(m.times.join(', '))}</td></tr>`)
    .join('');
  const warnings = s.assessments
    .filter((a) => new Date(a.at) >= addDays(new Date(), -days) && a.result.level !== 'yesil')
    .slice(-15)
    .map((a) => `<li><b>${formatDateTime(a.at)}</b> — ${LEVEL_LABEL[a.result.level]}: ${a.result.findings.map((f) => esc(f.message)).join(' ')}</li>`)
    .join('');
  const feeding = s.feedingLogs.filter((f) => new Date(f.at) >= addDays(new Date(), -days));
  const feedingTotal = feeding.reduce((a, f) => a + f.amountMl, 0);
  const poorTol = feeding.filter((f) => f.tolerated !== 'iyi').length;
  const scales = s.scaleResponses
    .slice(-6)
    .map((x) => `<li>${esc(getScale(x.scaleId)?.title ?? x.scaleId)}: <b>${x.score}</b> (${formatDate(x.at)})</li>`)
    .join('');

  return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"/>
<style>
body{font-family:-apple-system,Roboto,Arial,sans-serif;color:#1B262C;padding:24px;font-size:12px}
h1{color:#0E5E6F;font-size:20px;margin:0} h2{color:#0E5E6F;font-size:14px;border-bottom:1px solid #DDE4E7;padding-bottom:4px;margin-top:20px}
table{border-collapse:collapse;width:100%} td,th{border:1px solid #DDE4E7;padding:4px 6px;text-align:left} th{background:#E3F1F3}
.muted{color:#5B6B73} pre{white-space:pre-wrap;font-family:inherit;background:#F5F7F8;padding:8px;border-radius:6px}
.grid{display:flex;gap:8px}.box{flex:1;border:1px solid #DDE4E7;border-radius:6px;padding:8px;text-align:center}.box b{font-size:18px;display:block}
</style></head><body>
<h1>Bakım Pusulası — Evde Bakım Özeti</h1>
<div class="muted">Rapor tarihi: ${formatDateTime(new Date())} · Dönem: son ${days} gün · Bakımveren kodu: ${esc(s.settings.participantCode ?? '-')}</div>
<h2>Hasta özeti</h2><pre>${esc(emergencySummary(p))}</pre>
<h2>Göstergeler</h2>
<div class="grid">
<div class="box"><b>${r.medication.late + r.medication.skipped + r.medication.duplicates}</b>İlaç uygulama sorunu</div>
<div class="box"><b>${r.assessments.sari}</b>Sarı uyarı</div>
<div class="box"><b>${r.assessments.kirmizi}</b>Kırmızı uyarı</div>
<div class="box"><b>${r.erVisits}</b>Acil başvuru</div>
</div>
<p class="muted">İlaç: ${r.medication.total} kayıt · ${r.medication.late} geç · ${r.medication.skipped} atlanan · ${r.medication.duplicates} çift doz</p>
<h2>Güncel ilaçlar</h2>${meds ? `<table><tr><th>İlaç</th><th>Doz</th><th>Yol</th><th>Saat</th></tr>${meds}</table>` : '<p>Kayıtlı ilaç yok.</p>'}
<h2>Günlük izlem</h2>${vitalTable(s, days)}
<h2>Beslenme</h2><p>${feeding.length} kayıt, toplam ${feedingTotal} ml, ${poorTol} öğünde kısmi/kötü tolerans.</p>
<h2>Erken uyarı olayları</h2>${warnings ? `<ul>${warnings}</ul>` : '<p>Sarı/kırmızı uyarı yok.</p>'}
<h2>Ölçek sonuçları</h2>${scales ? `<ul>${scales}</ul>` : '<p>Ölçek yanıtı yok.</p>'}
<p class="muted" style="margin-top:24px">İçerik sürümü ${CONTENT_META.contentVersion}. Bu rapor bakımverenin girdiği verilerden üretilmiştir.</p>
</body></html>`;
}

export async function shareReportPdf(s: AppState, days = 7): Promise<void> {
  const html = buildReportHtml(s, days);
  if (Platform.OS === 'web') {
    await Print.printAsync({ html });
    return;
  }
  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Bakım raporunu paylaş', UTI: 'com.adobe.pdf' });
  }
}
