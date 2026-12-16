/**
 * Klinik içerik sürüm bilgisi.
 *
 * İçerik dosyaları (guides, emergencies, cpr, quizzes, faq, scales) uygulama
 * kodundan bağımsız olarak güncellenebilir ve OTA (EAS Update) ile
 * yayınlanabilir. Her içerik güncellemesinde CONTENT_VERSION artırılmalı,
 * onay bilgisi doldurulmalıdır.
 */
export const CONTENT_META = {
  contentVersion: '2026.12.0',
  reviewStatus: 'taslak' as 'taslak' | 'klinik_onayli',
  reviewedBy: '' as string,
  reviewedAt: '' as string,
  sources: [
    'European Resuscitation Council (ERC) Pediatrik Temel Yaşam Desteği Kılavuzu 2021',
    'Türk Resüsitasyon Derneği Temel Yaşam Desteği önerileri',
    'American Thoracic Society — Care of the Child with a Chronic Tracheostomy',
    'ESPGHAN — Enteral beslenme ve gastrostomi bakımı önerileri',
  ],
};

export const DISCLAIMER =
  'Bu uygulama sağlık ekibinizin verdiği eğitim ve talimatların yerini tutmaz. ' +
  'Çocuğunuza özel talimatlar her zaman önceliklidir. Acil durumda 112’yi arayın.';
