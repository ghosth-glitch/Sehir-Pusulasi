/**
 * Eğitim Akademisi içeriği: mini sınavlar, simülasyon senaryoları, video listesi.
 * TASLAK İÇERİK — klinik ekip onayı gerekir.
 */
import type { Quiz } from './types';

export const QUIZZES: Quiz[] = [
  {
    id: 'cpr',
    title: 'CPR bilgi düzeyi',
    questions: [
      {
        q: 'Çocukta göğüs basısının hızı dakikada kaç olmalıdır?',
        options: ['60–80', '100–120', '140–160', 'Fark etmez'],
        answer: 1,
        explain: 'Önerilen hız dakikada 100–120 basıdır.',
      },
      {
        q: 'Bakımveren için çocukta bası/soluk oranı nedir?',
        options: ['30:2', '15:2', '5:1', '10:1'],
        answer: 1,
        explain: 'Pediatrik TYD’de eğitimli kurtarıcılar için oran 15:2’dir.',
      },
      {
        q: 'Göğüs basısına başlamadan önce kaç kurtarıcı soluk verilir?',
        options: ['1', '2', '5', 'Hiç'],
        answer: 2,
        explain: 'Çocuklarda solunum kaynaklı arrest sık olduğu için önce 5 kurtarıcı soluk verilir.',
      },
      {
        q: 'Trakeostomili çocukta kurtarıcı soluk nasıl verilir?',
        options: ['Yalnızca ağızdan', 'Ambu kanüle bağlanarak', 'Soluk verilmez', 'Burundan'],
        answer: 1,
        explain: 'Ambu doğrudan kanüle bağlanır. Kanül tıkalıysa önce değiştirilir.',
      },
      {
        q: 'Bası derinliği ne olmalıdır?',
        options: ['1–2 cm', 'Göğsün en az 1/3’ü', 'Göğsün yarısı', 'Hissedilmeyecek kadar hafif'],
        answer: 1,
        explain: 'Göğüs ön-arka çapının en az 1/3’ü (bebekte ~4 cm, çocukta ~5 cm).',
      },
      {
        q: 'Solunum değerlendirmesi en fazla ne kadar sürmelidir?',
        options: ['3 saniye', '10 saniye', '30 saniye', '1 dakika'],
        answer: 1,
        explain: '10 saniyeden uzun süre değerlendirme yapmak basıyı geciktirir.',
      },
    ],
  },
  {
    id: 'trakeostomi',
    title: 'Trakeostomi bakımı ve aspirasyon',
    questions: [
      {
        q: 'Her aspirasyon denemesi en fazla ne kadar sürmelidir?',
        options: ['5–10 saniye', '30 saniye', '1 dakika', 'Sekresyon bitene kadar'],
        answer: 0,
        explain: 'Uzun aspirasyon satürasyon düşmesine neden olur.',
      },
      {
        q: 'Trakeostomi bağı ne kadar sıkı olmalıdır?',
        options: ['Çok sıkı', 'Bir parmak sığacak kadar', 'İki parmak', 'Gevşek'],
        answer: 1,
        explain: 'Bağ ile boyun arasına bir parmak sığmalıdır.',
      },
      {
        q: 'Aspirasyon kateteri ilerlemiyorsa ilk düşünülmesi gereken nedir?',
        options: ['Kateter bozuk', 'Trakeostomi tıkanması', 'Normal bir durum', 'Aspiratör basıncı düşük'],
        answer: 1,
        explain: 'Bu, tıkanmanın önemli bir işaretidir; gerekirse kanül hemen değiştirilir.',
      },
      {
        q: 'Kanül değişiminde obtüratör ne zaman çıkarılır?',
        options: ['Bağ bağlandıktan sonra', 'Kanül yerleşir yerleşmez', 'Ertesi gün', 'Çıkarılmaz'],
        answer: 1,
        explain: 'Obtüratör içerdeyken çocuk nefes alamaz.',
      },
      {
        q: 'Gece yatak başında hangisi bulunmalıdır?',
        options: ['Yalnızca aspiratör', 'Yedek kanül (aynı + küçük boy), ambu, aspiratör, makas', 'Yalnızca telefon', 'Hiçbiri'],
        answer: 1,
        explain: 'Acil set her zaman çocuğun yanında olmalıdır.',
      },
    ],
  },
  {
    id: 'beslenme',
    title: 'Tüple beslenme',
    questions: [
      {
        q: 'Beslenme sırasında baş kaç derece yukarıda olmalıdır?',
        options: ['0°', '10°', '30–45°', '90°'],
        answer: 2,
        explain: 'Reflü ve aspirasyon riskini azaltır.',
      },
      {
        q: 'Tüp tıkandığında ne kullanılır?',
        options: ['Kola', 'Ilık su ile nazik it-çek', 'Tel', 'Meyve suyu'],
        answer: 1,
        explain: 'Asitli içecekler ve tel tüpe zarar verir.',
      },
      {
        q: 'PEG butonu çıktığında neden acele edilir?',
        options: ['Mama bozulur', 'Stoma saatler içinde daralabilir', 'Acele gerekmez', 'Ağrı yapar'],
        answer: 1,
        explain: 'Stoma kapanabilir; hemen ekip aranmalıdır.',
      },
      {
        q: 'İlaçlar tüpten nasıl verilir?',
        options: ['Hepsi karıştırılarak', 'Mamaya katılarak', 'Ayrı ayrı, aralarda yıkanarak', 'Yıkamadan'],
        answer: 2,
        explain: 'Etkileşim ve tıkanmayı önler.',
      },
    ],
  },
  {
    id: 'cihaz',
    title: 'Solunum cihazı ve alarmlar',
    questions: [
      {
        q: 'Alarm çaldığında ilk yapılacak nedir?',
        options: ['Alarmı susturmak', 'Çocuğa bakmak', 'Firmayı aramak', 'Cihazı kapatmak'],
        answer: 1,
        explain: 'Önce çocuk, sonra cihaz.',
      },
      {
        q: 'Yüksek basınç alarmının sık nedeni hangisidir?',
        options: ['Sekresyon/tıkanma', 'Elektrik kesintisi', 'Devre kopması', 'Düşük batarya'],
        answer: 0,
        explain: 'Aspirasyon ve devrenin kontrolü gerekir.',
      },
      {
        q: 'Sebebi bulunamayan alarm ve çocukta sıkıntı varsa?',
        options: ['Beklemek', 'Ambu ile solutmak ve yardım çağırmak', 'Alarmı kapatmak', 'Ayarları değiştirmek'],
        answer: 1,
        explain: 'Çocuğu cihazdan ayırıp ambu ile solutun.',
      },
    ],
  },
  {
    id: 'ilac',
    title: 'İlaç güvenliği',
    questions: [
      {
        q: 'Bir doz atlandıysa ne yapılmaz?',
        options: ['İlaç kartına bakmak', 'İki dozu birlikte vermek', 'Ekibe danışmak', 'Kaydetmek'],
        answer: 1,
        explain: 'Çift doz verilmez.',
      },
      {
        q: '"Ezilmez" yazan tablet için doğru yaklaşım?',
        options: ['Ezip vermek', 'Eczacıya sıvı formu sormak', 'Yarıya bölmek', 'Vermemek'],
        answer: 1,
        explain: 'Uzatılmış salınımlı/kaplı ilaçlar ezilmez.',
      },
      {
        q: 'Bakımveren değişiminde neden devir kaydı yapılır?',
        options: ['Zorunlu değil', 'Çift doz/atlamayı önlemek için', 'Sadece istatistik için', 'Eczane için'],
        answer: 1,
        explain: 'Hangi dozun verildiği net olur.',
      },
    ],
  },
];

export function getQuiz(id: string): Quiz | undefined {
  return QUIZZES.find((q) => q.id === id);
}

export interface Scenario {
  id: string;
  title: string;
  situation: string;
  choices: { text: string; correct: boolean; feedback: string }[];
}

/** Simülasyon senaryoları — karar verme pratiği */
export const SCENARIOS: Scenario[] = [
  {
    id: 's1',
    title: 'Gece 03:00 — yüksek basınç alarmı',
    situation:
      'Ventilatör yüksek basınç alarmı veriyor. Satürasyon %95’ten %88’e düştü, çocuk huzursuz ve göğsünde çekilme var.',
    choices: [
      { text: 'Alarmı susturup sabahı beklerim', correct: false, feedback: 'Alarm asla susturulup beklenmez; çocuk sıkıntıda.' },
      { text: 'Önce aspirasyon yaparım; kateter ilerlemezse kanülü değiştiririm', correct: true, feedback: 'Doğru. Yüksek basınç + desatürasyon sıklıkla sekresyon/tıkanmadır.' },
      { text: 'Ventilatör ayarlarını değiştiririm', correct: false, feedback: 'Ayarlar yalnızca ekip tarafından değiştirilir.' },
    ],
  },
  {
    id: 's2',
    title: 'Banyo sonrası kanül çıktı',
    situation: 'Bağ değişimi sırasında çocuk öksürdü ve kanül tamamen dışarı çıktı.',
    choices: [
      { text: 'Aynı boy yedek kanülü obtüratörle takarım', correct: true, feedback: 'Doğru. Girmezse bir küçük boyu denersiniz.' },
      { text: 'Ekibi arayıp ne yapacağımı sorarım', correct: false, feedback: 'Önce kanül takılmalıdır; zaman kritik.' },
      { text: 'Çocuk ağlıyorsa sorun yok, beklerim', correct: false, feedback: 'Stoma daralabilir ve solunum bozulabilir.' },
    ],
  },
  {
    id: 's3',
    title: 'Nöbet 4. dakikada',
    situation: 'Çocuğunuzun nöbeti 4 dakikadır sürüyor. Nöbet planında kurtarma ilacı 5. dakikada veriliyor.',
    choices: [
      { text: 'İlacı hazırlarım, 5. dakikada veririm ve 112’yi ararım', correct: true, feedback: 'Doğru. Plan ve süre takibi kritik.' },
      { text: 'Ağzına kaşık koyarım', correct: false, feedback: 'Ağza hiçbir şey konmaz.' },
      { text: 'Nöbet bitene kadar beklerim', correct: false, feedback: 'Uzamış nöbet acildir.' },
    ],
  },
  {
    id: 's4',
    title: 'Besleme sırasında öksürük',
    situation: 'PEG ile bolus besleme sırasında çocuk öksürmeye başladı ve dudakları hafif morardı.',
    choices: [
      { text: 'Beslemeye devam ederim, geçer', correct: false, feedback: 'Aspirasyon şüphesinde besleme durdurulur.' },
      { text: 'Beslemeyi durdurur, pozisyon verir, aspire eder, satürasyonu kontrol ederim', correct: true, feedback: 'Doğru. Düzelmezse 112.' },
      { text: 'Su veririm', correct: false, feedback: 'Aspirasyon riskini artırır.' },
    ],
  },
];

export interface VideoItem {
  id: string;
  title: string;
  minutes: number;
  /** Klinik ekip tarafından çekilen videonun adresi. Boşsa "yakında" gösterilir. */
  url?: string;
  guideId?: string;
  phase: 'taburculuk_oncesi' | 'taburculuk_sonrasi' | 'her_ikisi';
}

export const VIDEOS: VideoItem[] = [
  { id: 'v-trach-care', title: 'Trakeostomi bakımı', minutes: 6, guideId: 'trakeostomi-bakimi', phase: 'taburculuk_oncesi' },
  { id: 'v-suction', title: 'Aspirasyon tekniği', minutes: 5, guideId: 'aspirasyon', phase: 'taburculuk_oncesi' },
  { id: 'v-tube-change', title: 'Acil kanül değişimi', minutes: 4, guideId: 'kanul-degisimi', phase: 'her_ikisi' },
  { id: 'v-ng', title: 'NG tüp ile beslenme', minutes: 5, guideId: 'ng-beslenme', phase: 'taburculuk_oncesi' },
  { id: 'v-peg', title: 'PEG bakımı ve beslenme', minutes: 6, guideId: 'peg-beslenme', phase: 'taburculuk_oncesi' },
  { id: 'v-vent', title: 'Ev tipi ventilatör ve alarmlar', minutes: 8, guideId: 'alarmlar', phase: 'her_ikisi' },
  { id: 'v-cpr', title: 'Çocukta temel yaşam desteği (CPR)', minutes: 7, phase: 'her_ikisi' },
  { id: 'v-cpr-trach', title: 'Trakeostomili çocukta CPR farkları', minutes: 4, phase: 'her_ikisi' },
];
