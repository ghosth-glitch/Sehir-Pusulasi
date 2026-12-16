import type { FaqItem } from './types';

export const FAQ: FaqItem[] = [
  {
    q: 'Uygulama internet olmadan çalışır mı?',
    a: 'Evet. Bakım planı, rehberler, acil durum adımları ve kayıtlar cihazınızda saklanır. İnternet yalnızca ekibe mesaj göndermek ve güncellemeleri almak için gerekir.',
    tags: ['genel'],
  },
  {
    q: 'Verilerim nerede saklanıyor?',
    a: 'Tüm kayıtlar telefonunuzda saklanır. Tele-izlem mesajları yalnızca bağlı olduğunuz sağlık ekibine gönderilir. Ayarlar › Verilerim bölümünden verilerinizi dışa aktarabilir veya silebilirsiniz.',
    tags: ['gizlilik', 'kvkk'],
  },
  {
    q: '112’yi aradığımda ne olur?',
    a: 'Telefonunuzun arama ekranı açılır ve aynı anda çocuğunuzun Acil Bilgi Ekranı gösterilir. Görevliye bu ekrandaki bilgileri okuyabilirsiniz.',
    tags: ['acil', '112'],
  },
  {
    q: 'Erken uyarı sonucu “sarı” çıktı, ne yapmalıyım?',
    a: 'Ek değerlendirme yapın (ölçümleri 15–30 dk içinde tekrarlayın), sağlık ekibinizle iletişime geçin. Belirtiler artarsa 112’yi arayın. Sonuç ne olursa olsun, içinizden bir ses kötü bir şey olduğunu söylüyorsa yardım isteyin.',
    tags: ['erken uyarı'],
  },
  {
    q: 'Bir ilaç dozunu atladım, ne yapmalıyım?',
    a: 'İlaç kartındaki “atlanan doz” kuralına bakın. Asla iki dozu birlikte vermeyin. Nöbet, kalp ilaçları ve steroidlerde ekibinizi arayın.',
    tags: ['ilaç'],
  },
  {
    q: 'Hatırlatıcı bildirimler gelmiyor.',
    a: 'Telefon ayarlarından Bakım Pusulası için bildirim iznini açın. Pil tasarruf modu bildirimleri geciktirebilir; uygulamayı pil optimizasyonundan hariç tutun.',
    tags: ['bildirim'],
  },
  {
    q: 'Birden fazla kişi bakım veriyor; nasıl takip ederiz?',
    a: 'Ayarlar › Bakımverenler bölümünden kişileri ekleyin ve o an bakımı yapan kişiyi seçin. İlaç kayıtları kimin verdiğiyle birlikte tutulur; İlaçlarım › Devir ekranından vardiya devri yapabilirsiniz.',
    tags: ['bakımveren'],
  },
  {
    q: 'Uygulama nasıl güncellenir?',
    a: 'İçerik ve küçük düzeltmeler uygulama açılırken otomatik indirilir. Ayarlar › Uygulama hakkında bölümünden güncellemeleri elle de kontrol edebilirsiniz.',
    tags: ['güncelleme'],
  },
];
