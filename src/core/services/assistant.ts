/**
 * Bakım Asistanı — içerik tabanlı soru-cevap.
 *
 * Şu an cihaz üzerinde çalışan, onaylı içerikten (rehberler, acil durum
 * protokolleri, SSS) kaynak göstererek yanıt üreten bir arama motorudur.
 * Uydurma bilgi üretmez; yalnızca klinik ekibin onayladığı metni gösterir.
 *
 * Büyük dil modeli (LLM) entegrasyonu için `AssistantProvider` arayüzü
 * kullanılır. LLM çağrısı API anahtarını korumak için MUTLAKA sunucu
 * üzerinden yapılmalı, yanıtlar bu yerel kaynaklarla sınırlandırılmalı
 * (RAG) ve kırmızı bayrak içeren sorularda acil yönlendirme öncelikli
 * olmalıdır.
 */
import { EMERGENCIES } from '@/content/emergencies';
import { FAQ } from '@/content/faq';
import { GUIDES } from '@/content/guides';

export interface AssistantSource {
  kind: 'rehber' | 'acil' | 'sss';
  id: string;
  title: string;
  snippet: string;
  route: string;
}

export interface AssistantAnswer {
  urgent: boolean;
  intro: string;
  sources: AssistantSource[];
}

export interface AssistantProvider {
  ask(question: string): Promise<AssistantAnswer>;
}

/** Türkçe karakterleri sadeleştirip küçük harfe çevirir */
export function normalize(s: string): string {
  return s
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9\s]/g, ' ');
}

const STOP = new Set(['ve', 'ile', 'bir', 'bu', 'ne', 'nasil', 'mi', 'mu', 'icin', 'da', 'de', 'ki', 'ben', 'cocugum', 'cocuk', 'yapmaliyim', 'yaparim', 'olursa', 'zaman', 'neden']);

/** Sık geçen kökler: çekimli halleri aynı köke indirgenir (çıktı/çıkarsa/çıkması → cik) */
const ROOTS: [string, string][] = [
  ['cik', 'cik'],
  ['tikan', 'tikan'],
  ['tikal', 'tikan'],
  ['kus', 'kus'],
  ['bogul', 'bogul'],
  ['morar', 'morar'],
  ['nobet', 'nobet'],
];

export function stem(t: string): string {
  for (const [prefix, root] of ROOTS) if (t.startsWith(prefix)) return root;
  return t.length > 5 ? t.slice(0, 5) : t; // kaba gövdeleme (Türkçe ekler)
}

function tokens(s: string): string[] {
  return normalize(s)
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map(stem);
}

/** Acil yönlendirme gerektiren ifadeler */
const URGENT_PATTERNS = [
  'nefes almiyor', 'nefes alamiyor', 'morar', 'mosmor', 'yanit vermiyor', 'bayild', 'kanul cikti', 'kanul tikandi',
  'tikandi', 'nobet durmuyor', 'nobet gecmiyor', 'bilinc', 'bogul', 'uyanmiyor', 'kalp durdu', 'apne',
];

export function isUrgent(question: string): boolean {
  const n = normalize(question);
  return URGENT_PATTERNS.some((p) => n.includes(p));
}

interface Doc extends AssistantSource {
  tokens: Set<string>;
  titleTokens: Set<string>;
}

let INDEX: Doc[] | null = null;

function buildIndex(): Doc[] {
  const docs: Doc[] = [];
  for (const g of GUIDES) {
    const body = [g.summary, ...(g.prepare ?? []), ...g.steps.map((s) => `${s.title ?? ''} ${s.text} ${s.warning ?? ''}`), ...(g.redFlags ?? [])].join(' ');
    docs.push({
      kind: 'rehber', id: g.id, title: g.title, snippet: g.summary, route: `/rehber/${g.id}`,
      tokens: new Set(tokens(body)), titleTokens: new Set(tokens(g.title)),
    });
  }
  for (const e of EMERGENCIES) {
    const body = [...e.recognize, ...e.steps.map((s) => s.text), ...e.after].join(' ');
    docs.push({
      kind: 'acil', id: e.id, title: e.title, snippet: e.steps[0]?.text ?? '', route: `/acil/${e.id}`,
      tokens: new Set(tokens(body)), titleTokens: new Set(tokens(e.title)),
    });
  }
  FAQ.forEach((f, i) => {
    docs.push({
      kind: 'sss', id: `sss-${i}`, title: f.q, snippet: f.a, route: '/sss',
      tokens: new Set(tokens(`${f.a} ${(f.tags ?? []).join(' ')}`)), titleTokens: new Set(tokens(f.q)),
    });
  });
  return docs;
}

export function searchContent(question: string, limit = 4): AssistantSource[] {
  INDEX ??= buildIndex();
  const q = tokens(question);
  if (!q.length) return [];
  const scored = INDEX.map((d) => {
    let score = 0;
    for (const t of q) {
      if (d.titleTokens.has(t)) score += 3;
      if (d.tokens.has(t)) score += 1;
    }
    if (d.kind === 'acil' && (isUrgent(question) || score >= 6)) score += 2;
    return { d, score };
  })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
  return scored.map(({ d }) => ({ kind: d.kind, id: d.id, title: d.title, snippet: d.snippet, route: d.route }));
}

export const localAssistant: AssistantProvider = {
  async ask(question) {
    const urgent = isUrgent(question);
    const sources = searchContent(question);
    let intro: string;
    if (urgent) intro = 'Bu bir acil durum olabilir. Çocuk nefes almıyor veya yanıt vermiyorsa HEMEN 112’yi arayın ve CPR’ye başlayın.';
    else if (sources.length) intro = 'Onaylı bakım içeriğinde şu başlıkları buldum:';
    else intro = 'Bu konuda içerikte bir yanıt bulamadım. Sorunuzu sağlık ekibinize Tele-izlem üzerinden iletebilirsiniz.';
    return { urgent, intro, sources };
  },
};
