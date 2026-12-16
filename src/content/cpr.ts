/**
 * Çocuk Temel Yaşam Desteği (TYD) — ERC 2021 pediatrik algoritmasına dayalı
 * bakımveren sürümü. TASLAK İÇERİK — klinik ekip onayı gerekir.
 */
export interface CprStep {
  id: string;
  title: string;
  text: string;
  infant?: string;
  child?: string;
  trach?: string;
}

export const CPR_STEPS: CprStep[] = [
  { id: 'guvenlik', title: '1. Güvenlik ve yanıt', text: 'Ortamın güvenli olduğundan emin olun. Çocuğa seslenin, nazikçe dokunun.' },
  {
    id: 'yardim',
    title: '2. Yardım çağırın',
    text: 'Yüksek sesle yardım isteyin. 112’yi hoparlörde arayın, telefonu yanınıza koyun.',
  },
  {
    id: 'havayolu',
    title: '3. Hava yolunu açın',
    text: 'Baş geri – çene yukarı.',
    infant: 'Bebekte baş nötr pozisyonda (aşırı geriye itmeyin).',
    child: 'Çocukta baş hafif geride, çene yukarı.',
    trach: 'Trakeostomi varsa: kanülün yerinde olduğunu kontrol edin, aspire edin. Tıkalıysa HEMEN değiştirin.',
  },
  { id: 'solunum', title: '4. Solunumu değerlendirin', text: 'En fazla 10 saniye bakın, dinleyin, hissedin. Ara sıra hıçkırık benzeri soluk normal solunum değildir.' },
  {
    id: 'kurtarici',
    title: '5. 5 kurtarıcı soluk',
    text: 'Normal solunum yoksa 5 kurtarıcı soluk verin; her biri ~1 saniye, göğsün kalktığını görün.',
    infant: 'Bebekte ağız-ağız+burun.',
    child: 'Çocukta ağız-ağız, burnu kapatarak.',
    trach: 'Trakeostomide: ambu’yu doğrudan kanüle bağlayarak soluk verin. Hava ağızdan kaçıyorsa ağız ve burnu kapatın.',
  },
  {
    id: 'kompresyon',
    title: '6. Göğüs basısı 15 : 2',
    text: 'Yaşam belirtisi yoksa 15 göğüs basısı + 2 soluk. Hız dakikada 100–120. Derinlik göğsün en az 1/3’ü. Her basıdan sonra göğsün tam geri gelmesine izin verin.',
    infant: 'Bebekte: göğüs kemiğinin alt yarısına iki başparmak (sarma) veya iki parmak; ~4 cm.',
    child: 'Çocukta: göğüs kemiğinin alt yarısına tek ya da iki el topuğu; ~5 cm.',
  },
  {
    id: 'yalniz',
    title: 'Yalnızsanız',
    text: 'Telefonunuz yoksa 1 dakika CPR yaptıktan sonra yardım çağırın; telefonunuz varsa hoparlörde 112’yi arayıp CPR’ye devam edin.',
  },
  {
    id: 'devam',
    title: '7. Devam edin',
    text: 'Çocuk yaşam belirtisi gösterene, 112 ekibi gelene ya da tükenene kadar ara vermeyin. İkinci kişi varsa her 2 dakikada bir görev değiştirin.',
  },
];

export const CPR_AFTER = [
  'Çocuk normal solumaya başlarsa yan pozisyona (derlenme pozisyonu) getirin; trakeostomili çocukta kanülün açık kaldığından emin olun.',
  'Satürasyon ve solunumu sürekli izleyin.',
  '112 ekibine çocuğun Acil Bilgi Ekranını gösterin (tanı, cihazlar, ilaçlar, alerjiler).',
  'İlaçlarınızı ve yedek kanülü hastaneye götürün.',
  'Yaşadığınız olayı daha sonra ekibinizle konuşun; bu deneyim ağır olabilir, destek isteyin.',
];

/** Kompresyon pratiği için metronom hızı (dakikada) */
export const CPR_RATE = 110;
export const CPR_RATIO = { compressions: 15, breaths: 2 };
