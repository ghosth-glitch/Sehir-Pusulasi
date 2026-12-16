import { useRouter } from 'expo-router';

import { colors } from '@/core/theme';
import { ListItem, Screen, Section, type IconName } from '@/core/ui';

type Item = { title: string; subtitle?: string; route: string; icon: IconName; color?: string; bg?: string };

/** Proje dokümanındaki menü yapısı */
const GROUPS: { title: string; items: Item[] }[] = [
  {
    title: 'Çocuğum',
    items: [
      { title: 'Çocuğumun Bakım Planı', subtitle: 'Profil, “normal hali”, iletişim', route: '/profil', icon: 'person-circle' },
      { title: 'İlaçlarım', subtitle: 'Doz çizelgesi, ilaç kartları, devir', route: '/ilaclar', icon: 'medkit', color: colors.blue, bg: colors.blueSoft },
      { title: 'Beslenme', subtitle: 'Plan, tolerans kaydı, rehberler', route: '/beslenme', icon: 'nutrition', color: colors.green, bg: colors.greenSoft },
      { title: 'Trakeostomi ve Solunum', subtitle: 'Bakım, aspirasyon, sekresyon', route: '/modul/solunum', icon: 'cloud' },
      { title: 'Solunum Cihazları', subtitle: 'Ventilatör/BiPAP ekranı, alarmlar', route: '/modul/cihaz', icon: 'hardware-chip' },
      { title: 'Oksijen ve Satürasyon Takibi', route: '/rehber/pulse-oksimetre', icon: 'heart-half' },
      { title: 'İlaç Güvenliği Rehberleri', route: '/modul/ilac', icon: 'shield-checkmark', color: colors.blue, bg: colors.blueSoft },
    ],
  },
  {
    title: 'Acil',
    items: [
      { title: 'Acil Durumda Ne Yapmalıyım?', route: '/acil', icon: 'alert-circle', color: colors.red, bg: colors.redSoft },
      { title: 'CPR ve 112', route: '/cpr', icon: 'heart-circle', color: colors.red, bg: colors.redSoft },
      { title: 'Çocuğum Kötüleşiyor mu?', subtitle: 'Erken uyarı', route: '/erken-uyari', icon: 'speedometer', color: colors.yellow, bg: colors.yellowSoft },
    ],
  },
  {
    title: 'Takip',
    items: [
      { title: 'Günlük İzlem Kayıtları', route: '/izlem', icon: 'pulse' },
      { title: 'Malzeme ve Cihaz Kontrolü', route: '/ekipman', icon: 'cube', color: colors.yellow, bg: colors.yellowSoft },
      { title: 'Hastane ile İletişim / Tele-görüşme', route: '/tele', icon: 'chatbubbles', color: colors.purple, bg: colors.purpleSoft },
      { title: 'Raporlar / PDF Çıktı', route: '/raporlar', icon: 'document-text' },
    ],
  },
  {
    title: 'Öğren ve Destek',
    items: [
      { title: 'Eğitim Akademisi', subtitle: 'Videolar, sınavlar, simülasyonlar', route: '/egitim', icon: 'school' },
      { title: 'Psikososyal Destek', subtitle: '“Yalnız değilsiniz”', route: '/destek', icon: 'heart', color: colors.purple, bg: colors.purpleSoft },
      { title: 'Bakım Asistanı', subtitle: 'Soru sorun, rehberi bulsun', route: '/asistan', icon: 'sparkles' },
      { title: 'Destek ve Sık Sorulan Sorular', route: '/sss', icon: 'help-circle' },
      { title: 'Ayarlar', subtitle: 'Bakımverenler, bildirimler, sürüm', route: '/ayarlar', icon: 'settings' },
    ],
  },
];

export default function MenuScreen() {
  const router = useRouter();
  return (
    <Screen>
      {GROUPS.map((g) => (
        <Section key={g.title} title={g.title}>
          {g.items.map((i) => (
            <ListItem
              key={i.route}
              title={i.title}
              subtitle={i.subtitle}
              icon={i.icon}
              iconColor={i.color}
              iconBg={i.bg}
              onPress={() => router.push(i.route as never)}
            />
          ))}
        </Section>
      ))}
    </Screen>
  );
}
