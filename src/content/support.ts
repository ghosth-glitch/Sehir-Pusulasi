/** Psikososyal destek: kaynaklar ve olumlu geri bildirim mesajları */

export const SUPPORT_RESOURCES = [
  {
    title: 'Evde Sağlık Hizmetleri',
    text: 'İl Sağlık Müdürlüğü evde sağlık birimi — ev ziyareti, cihaz ve sarf desteği.',
    phone: '444 38 33',
  },
  {
    title: 'ALO 183 Sosyal Destek Hattı',
    text: 'Aile ve Sosyal Hizmetler Bakanlığı — evde bakım maaşı, sosyal hizmet danışmanlığı.',
    phone: '183',
  },
  {
    title: 'Hastane sosyal hizmet birimi',
    text: 'Taburcu olduğunuz hastanenin sosyal hizmet uzmanı. Numarayı Profil › İletişim bölümüne ekleyin.',
  },
  {
    title: 'Aile destek grupları',
    text: 'Benzer deneyimleri yaşayan ailelerle görüşmek yalnızlık hissini azaltır. Ekibinizden yakınınızdaki grupları isteyin.',
  },
];

export const ENCOURAGEMENTS = [
  'Bugün çocuğunuz için çok değerli işler yaptınız.',
  'Her kayıt, ekibinizin çocuğunuzu daha iyi anlamasına yardım ediyor.',
  'Öğrendiğiniz her beceri, acil bir anda fark yaratır.',
  'Kendinize iyi bakmak da bakımın bir parçasıdır.',
  'Yalnız değilsiniz — ekibiniz bir mesaj uzağınızda.',
];

export function encouragementFor(date: Date = new Date()): string {
  return ENCOURAGEMENTS[date.getDate() % ENCOURAGEMENTS.length];
}
