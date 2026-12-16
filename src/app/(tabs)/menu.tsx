import { useRouter } from 'expo-router';
import { useMemo } from 'react';

import { useStore } from '@/core/store';
import { colors } from '@/core/theme';
import { ListItem, Screen, Section, type IconName } from '@/core/ui';

type Item = { title: string; route: string; icon: IconName; color?: string; bg?: string; show?: boolean };

export default function MenuScreen() {
  const router = useRouter();
  const profile = useStore((s) => s.profile);

  // Sade menü: yalnız çocuğa uyan başlıklar
  const groups = useMemo(() => {
    const resp = profile?.respiratorySupport ?? [];
    const hasDevice = resp.some((r) => r === 'homevent' || r === 'bipap' || r === 'cpap');
    const g: { title: string; items: Item[] }[] = [
      {
        title: 'Çocuğum',
        items: [
          { title: 'Çocuğumun bilgileri', route: '/profil', icon: 'person-circle' },
          { title: 'İlaçlar', route: '/ilaclar', icon: 'medkit', color: colors.blue, bg: colors.blueSoft },
          { title: 'Beslenme', route: '/beslenme', icon: 'nutrition', color: colors.green, bg: colors.greenSoft },
          { title: 'Ölçüm kayıtları', route: '/izlem', icon: 'pulse', color: colors.orange, bg: colors.orangeSoft },
          { title: 'Malzemeler ve cihazlar', route: '/ekipman', icon: 'cube', color: colors.purple, bg: colors.purpleSoft },
        ],
      },
      {
        title: 'Bilgi',
        items: [
          { title: 'Nefes ve trakeostomi', route: '/modul/solunum', icon: 'cloud', show: resp.length > 0 },
          { title: 'Solunum cihazı', route: '/modul/cihaz', icon: 'hardware-chip', show: hasDevice },
          { title: 'Eğitimler ve testler', route: '/egitim', icon: 'school' },
          { title: 'Soru sor', route: '/asistan', icon: 'chatbubble-ellipses' },
          { title: 'Sık sorulan sorular', route: '/sss', icon: 'help-circle' },
        ],
      },
      {
        title: 'Destek',
        items: [
          { title: 'Sağlık ekibime yaz', route: '/tele', icon: 'chatbubbles', color: colors.purple, bg: colors.purpleSoft },
          { title: 'Kendinize de iyi bakın', route: '/destek', icon: 'heart', color: colors.red, bg: colors.redSoft },
        ],
      },
      {
        title: 'Diğer',
        items: [
          { title: 'Rapor al (doktor için)', route: '/raporlar', icon: 'document-text' },
          { title: 'Ayarlar', route: '/ayarlar', icon: 'settings' },
        ],
      },
    ];
    return g.map((x) => ({ ...x, items: x.items.filter((i) => i.show !== false) }));
  }, [profile]);

  return (
    <Screen>
      {groups.map((g) => (
        <Section key={g.title} title={g.title}>
          {g.items.map((i) => (
            <ListItem key={i.route} title={i.title} icon={i.icon} iconColor={i.color} iconBg={i.bg} onPress={() => router.push(i.route as never)} />
          ))}
        </Section>
      ))}
    </Screen>
  );
}
