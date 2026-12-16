/**
 * "Nasıl yapılır?" — videolu kısa bakım kartları (videolar `video` alanına
 * eklenir; GIF'ler ana sayfa, acil ve rehber ekranlarında kullanılır).
 *
 * Bilerek KISA ve SADE tutulur: en çok 5 adım, her adım tek cümle, tıbbi
 * terim yerine günlük dil. Ayrıntı isteyen ilgili rehbere (guideId) geçer.
 * GIF kaynakları: tools/gif/scenes.html → `node tools/gif/render.js`
 */
import type { Guide } from './types';

export const GIFS = {
  'el-yikama': require('../../assets/gif/el-yikama.gif'),
  aspirasyon: require('../../assets/gif/aspirasyon.gif'),
  'trakeostomi-bakimi': require('../../assets/gif/trakeostomi-bakimi.gif'),
  'tupten-ilac': require('../../assets/gif/tupten-ilac.gif'),
  beslenme: require('../../assets/gif/beslenme.gif'),
  'kalp-masaji': require('../../assets/gif/kalp-masaji.gif'),
  pozisyon: require('../../assets/gif/pozisyon.gif'),
  saturasyon: require('../../assets/gif/saturasyon.gif'),
  hatirlatici: require('../../assets/gif/hatirlatici.gif'),
  'arama-112': require('../../assets/gif/arama-112.gif'),
  'nefes-sayma': require('../../assets/gif/nefes-sayma.gif'),
} as const;

export type GifId = keyof typeof GIFS;

/**
 * Video kaynağı: uzak adres (https://...mp4 / .m3u8) ya da yerel dosya
 * (require('../../assets/video/el-yikama.mp4')).
 */
export type VideoSource = string | number;

export interface HowTo {
  id: string;
  title: string;
  /** Ne zaman yapılır — tek satır */
  when: string;
  gif: GifId;
  /** "Nasıl yapılır?" videosu — eklenene kadar oynat simgeli kapak gösterilir */
  video?: VideoSource;
  steps: string[];
  /** Tek cümlelik en önemli uyarı */
  warning?: string;
  /** Ayrıntılı rehber */
  guideId?: string;
  relevantFor?: Guide['relevantFor'];
}

export const HOWTOS: HowTo[] = [
  {
    id: 'el-yikama',
    title: 'El yıkama',
    when: 'Her bakımdan önce ve sonra',
    gif: 'el-yikama',
    steps: [
      'Ellerinizi suyla ıslatın, sabunlayın.',
      'En az 20 saniye ovun: avuç, parmak araları, tırnak uçları.',
      'Bol suyla durulayın.',
      'Temiz, tek kullanımlık havluyla kurulayın.',
    ],
  },
  {
    id: 'aspirasyon',
    title: 'Trakeostomiden balgam çekme',
    when: 'Hırıltı, öksürük ya da balgam sesi duyduğunuzda',
    gif: 'aspirasyon',
    steps: [
      'Ellerinizi yıkayın, eldiven giyin.',
      'Sondanın ne kadar gireceğini (kanül boyu) önceden ayarlayın.',
      'Sondayı ÇEKMEDEN nazikçe kanülün ucuna kadar sokun.',
      'Döndürerek ÇEKEREK çıkarın — en fazla 5 saniye.',
      'Çocuğunuzun rengine bakın; gerekirse dinlendirip tekrarlayın.',
    ],
    warning: 'Sondayı kanülün ucundan ileri itmeyin.',
    guideId: 'aspirasyon',
    relevantFor: ['trakeostomi'],
  },
  {
    id: 'trakeostomi-bakimi',
    title: 'Trakeostomi çevresi bakımı',
    when: 'Günde 1–2 kez ve ıslandığında',
    gif: 'trakeostomi-bakimi',
    steps: [
      'Ellerinizi yıkayın; serum fizyolojik ve gazlı bez hazırlayın.',
      'Kanülün çevresini nemli gazlı bezle içten dışa silin.',
      'Kuru bezle kurulayın.',
      'Yeni yarık gazlı bezi yerleştirin.',
      'Bağın altına bir parmak sığdığını kontrol edin.',
    ],
    warning: 'Kızarıklık, akıntı veya kötü koku varsa ekibinize haber verin.',
    guideId: 'trakeostomi-bakimi',
    relevantFor: ['trakeostomi'],
  },
  {
    id: 'tupten-ilac',
    title: 'Tüpten ilaç verme',
    when: 'Her ilaç saatinde',
    gif: 'tupten-ilac',
    steps: [
      'Önce tüpü biraz suyla yıkayın.',
      'Her ilacı ayrı enjektörle, tek tek verin.',
      'İki ilacın arasında tüpü suyla yıkayın.',
      'En sonda tüpü tekrar yıkayıp kapatın.',
    ],
    warning: 'İlaçları birbirine veya mamaya karıştırmayın.',
    guideId: 'tupten-ilac',
    relevantFor: ['ng', 'peg'],
  },
  {
    id: 'beslenme',
    title: 'Tüple beslenme',
    when: 'Beslenme saatlerinde',
    gif: 'beslenme',
    steps: [
      'Çocuğunuzun başını yükseltin (yarı oturur).',
      'Tüpün yerinde olduğunu öğretildiği gibi kontrol edin.',
      'Mamayı oda sıcaklığında, yavaşça verin.',
      'Bitince tüpü suyla yıkayın.',
      'Yarım saat başı yüksek kalsın.',
    ],
    warning: 'Öksürük, morarma veya kusma olursa hemen durdurun.',
    guideId: 'ng-beslenme',
    relevantFor: ['ng', 'peg'],
  },
  {
    id: 'pozisyon',
    title: 'Pozisyon değiştirme',
    when: 'Yaklaşık 2 saatte bir',
    gif: 'pozisyon',
    steps: [
      'Sırt üstü → sağ yan → sol yan sırasıyla çevirin.',
      'Yastıkla sırtını ve dizlerinin arasını destekleyin.',
      'Tüplerin ve kabloların gerilmediğine bakın.',
      'Cildinde kızarıklık olup olmadığına bakın.',
    ],
  },
  {
    id: 'saturasyon',
    title: 'Oksijen ölçme',
    when: 'Planlı ölçüm saatlerinde ve çocuğunuz kötü görünürse',
    gif: 'saturasyon',
    steps: [
      'Probu el veya ayak parmağına takın, ışık tırnağa gelsin.',
      'Çocuğunuz sakinken ölçün.',
      'Sayı oturana kadar yaklaşık 30 saniye bekleyin.',
      'Değer düşükse önce probun yerini kontrol edip tekrar ölçün.',
    ],
    warning: 'Düşük çıkıyor ve çocuğunuz morarıyorsa Acil ekranına geçin.',
    guideId: 'pulse-oksimetre',
  },
  {
    id: 'nefes-sayma',
    title: 'Nefes sayma',
    when: '“Çocuğum nasıl?” kontrolünde',
    gif: 'nefes-sayma',
    steps: [
      'Çocuğunuz sakin ya da uykudayken sayın.',
      'Göğsün her kalkışı 1 nefestir.',
      '1 dakika boyunca sayın.',
      'Sonucu “Çocuğum nasıl?” ekranına yazın.',
    ],
  },
  {
    id: 'kalp-masaji',
    title: 'Kalp masajı',
    when: 'Tepki yok ve normal nefes almıyorsa',
    gif: 'kalp-masaji',
    steps: [
      '112’yi arayın, telefonu hoparlöre alın.',
      'Çocuğunuzu sert bir zemine sırt üstü yatırın.',
      'Göğsün ortasına bastırın: bebekte 2 parmak, çocukta tek el.',
      'Dakikada 100–120 kez, hızlı ve güçlü bastırın.',
      '30 bası sonra 2 nefes; ekip gelene kadar devam edin.',
    ],
    warning: 'Trakeostomisi varsa nefesleri ambu ile kanülden verin.',
  },
];

export const getHowTo = (id: string) => HOWTOS.find((h) => h.id === id);

/** Rehber ve acil durum ekranlarında gösterilecek GIF eşleşmeleri */
export const GIF_FOR: Record<string, GifId> = {
  aspirasyon: 'aspirasyon',
  'trakeostomi-bakimi': 'trakeostomi-bakimi',
  'tupten-ilac': 'tupten-ilac',
  'ng-beslenme': 'beslenme',
  'peg-beslenme': 'beslenme',
  'bolus-pompa': 'beslenme',
  'pulse-oksimetre': 'saturasyon',
  'trakeostomi-tikanmasi': 'aspirasyon',
  'siddetli-sekresyon': 'aspirasyon',
  desaturasyon: 'saturasyon',
};

/** Hatırlatıcı kategorisine göre GIF */
export const GIF_FOR_CATEGORY: Partial<Record<string, GifId>> = {
  ilac: 'tupten-ilac',
  beslenme: 'beslenme',
  flush: 'tupten-ilac',
  aspirasyon: 'aspirasyon',
  pozisyon: 'pozisyon',
  trakeostomi: 'trakeostomi-bakimi',
  izlem: 'saturasyon',
};
