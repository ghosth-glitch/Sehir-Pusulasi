/**
 * Araştırma ölçekleri.
 *
 * DİKKAT: Aşağıdaki maddeler YER TUTUCU ÖRNEKLERDİR. Araştırmada
 * Türkçe geçerlik-güvenirliği yapılmış ölçekler kullanılmalı ve ölçek
 * sahiplerinden kullanım izni alınmalıdır. Maddeler ve puan bantları
 * buradan güncellenir; puanlama motoru (src/domain/scales.ts) değişmez.
 */
import type { ScaleDefinition } from '@/domain/scales';

const LIKERT5 = [
  { value: 1, label: 'Hiç' },
  { value: 2, label: 'Az' },
  { value: 3, label: 'Orta' },
  { value: 4, label: 'Çok' },
  { value: 5, label: 'Tamamen' },
];

export const SCALES: ScaleDefinition[] = [
  {
    id: 'oz-yeterlilik',
    title: 'Bakım öz-yeterliliği',
    description: 'Çocuğunuzun bakımını yapabileceğinize ne kadar güveniyorsunuz?',
    draft: true,
    options: LIKERT5,
    items: [
      { text: 'Trakeostomi/solunum cihazı bakımını güvenle yapabilirim.' },
      { text: 'Aspirasyonun ne zaman gerektiğini anlayabilirim.' },
      { text: 'Tüple beslemeyi doğru şekilde yapabilirim.' },
      { text: 'İlaçları doğru doz ve saatte verebilirim.' },
      { text: 'Çocuğumun kötüleştiğini erken fark edebilirim.' },
      { text: 'Kanül çıkması/tıkanması durumunda ne yapacağımı biliyorum.' },
      { text: 'Gerekirse CPR uygulayabilirim.' },
      { text: 'Cihaz alarmlarında doğru tepki verebilirim.' },
      { text: 'Ne zaman sağlık ekibini, ne zaman 112’yi arayacağımı biliyorum.' },
      { text: 'Bakım sırasında yaşadığım kaygıyla baş edebilirim.' },
    ],
    bands: [
      { min: 10, max: 23, label: 'Düşük öz-yeterlilik', tone: 'dikkat', advice: 'Eğitim Akademisi’ndeki beceri listelerini ekibinizle birlikte tekrar edin.' },
      { min: 24, max: 37, label: 'Orta öz-yeterlilik', tone: 'orta', advice: 'Kendinizi daha az güvende hissettiğiniz konuları ekibinizle konuşun.' },
      { min: 38, max: 50, label: 'Yüksek öz-yeterlilik', tone: 'iyi', advice: 'Harika gidiyorsunuz! Simülasyonlarla becerilerinizi taze tutun.' },
    ],
  },
  {
    id: 'bakim-yuku',
    title: 'Bakım yükü ve tükenmişlik taraması',
    description: 'Son iki haftayı düşünerek yanıtlayın.',
    draft: true,
    options: [
      { value: 0, label: 'Hiçbir zaman' },
      { value: 1, label: 'Nadiren' },
      { value: 2, label: 'Bazen' },
      { value: 3, label: 'Sık sık' },
      { value: 4, label: 'Neredeyse her zaman' },
    ],
    items: [
      { text: 'Kendime yeterince zaman ayıramadığımı hissediyorum.' },
      { text: 'Bakım nedeniyle yorgun ve uykusuzum.' },
      { text: 'Bakım sorumluluğu beni bunaltıyor.' },
      { text: 'Sosyal hayatım olumsuz etkilendi.' },
      { text: 'Gelecek konusunda kaygı duyuyorum.' },
      { text: 'Yalnız olduğumu hissediyorum.' },
      { text: 'Destek istediğimde yardım bulabiliyorum.', reverse: true },
    ],
    bands: [
      { min: 0, max: 9, label: 'Düşük bakım yükü', tone: 'iyi' },
      { min: 10, max: 18, label: 'Orta bakım yükü', tone: 'orta', advice: 'Görev paylaşım planı oluşturmayı ve kısa molalar planlamayı deneyin.' },
      { min: 19, max: 28, label: 'Yüksek bakım yükü', tone: 'dikkat', advice: 'Sosyal hizmet uzmanı veya psikolojik destek için ekibinizle iletişime geçin.' },
    ],
  },
  {
    id: 'memnuniyet',
    title: 'Uygulama memnuniyeti',
    description: 'Bakım Pusulası hakkındaki görüşleriniz.',
    draft: true,
    options: LIKERT5,
    items: [
      { text: 'Uygulamayı kullanmak kolay.' },
      { text: 'Bilgiler anlaşılır.' },
      { text: 'Acil durumda işime yaradı / yarayacağını düşünüyorum.' },
      { text: 'Sağlık ekibine ulaşmamı kolaylaştırdı.' },
      { text: 'Kendimi daha güvende hissediyorum.' },
      { text: 'Başka ailelere öneririm.' },
    ],
    bands: [
      { min: 6, max: 14, label: 'Düşük memnuniyet', tone: 'dikkat' },
      { min: 15, max: 22, label: 'Orta memnuniyet', tone: 'orta' },
      { min: 23, max: 30, label: 'Yüksek memnuniyet', tone: 'iyi' },
    ],
  },
];

export function getScale(id: string): ScaleDefinition | undefined {
  return SCALES.find((s) => s.id === id);
}
