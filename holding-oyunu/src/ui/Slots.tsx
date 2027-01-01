import { View } from 'react-native';

import { date, usd } from '@/game/format';
import { useGame } from '@/store';

import { Btn, Card, ConfirmBtn, Row, Sym, T } from './kit';
import { C } from './theme';

const two = (n: number) => String(n).padStart(2, '0');
export const clock = (ms: number) => {
  const d = new Date(ms);
  return `${two(d.getDate())}.${two(d.getMonth() + 1)}.${d.getFullYear()} ${two(d.getHours())}.${two(d.getMinutes())}`;
};

/** Kayıt yuvaları. `loadOnly`: oyun açık değilken yalnız yükleme */
export function Slots({ loadOnly = false, onLoaded }: { loadOnly?: boolean; onLoaded?: () => void }) {
  const slots = useGame((s) => s.slots);
  const { saveSlot, loadSlot, deleteSlot } = useGame.getState();
  const load = async (i: number) => {
    if (await loadSlot(i)) onLoaded?.();
  };
  return (
    <View style={{ gap: 10 }}>
      {slots.map((m, i) => (loadOnly && !m ? null : (
        <Card key={i} style={{ gap: 10 }}>
          <Row style={{ gap: 12 }}>
            <Sym name={m ? 'content-save-check' : 'content-save-outline'} size={28} color={m ? C.petrol : C.muted} />
            <View style={{ flex: 1 }}>
              <T v="label" numberOfLines={1}>{m ? m.holdingName : `${i + 1}. yuva boş`}</T>
              {m ? <T v="small">{date(m.day)}, {m.firms} şirket, {usd(m.worthUsd)}</T> : null}
              {m ? <T v="small">Kaydedildi: {clock(m.savedAt)}</T> : null}
            </View>
          </Row>
          {loadOnly ? <Btn label="Bu kayıttan devam et" icon="folder-open" kind="plain" onPress={() => void load(i)} /> : m ? (
            <>
              <ConfirmBtn kind="plain" label="Üstüne kaydet" confirm="Bu yuvadaki eski kayıt silinip şimdiki oyun yazılacak." onPress={() => void saveSlot(i)} />
              <ConfirmBtn kind="plain" label="Bu kaydı yükle" confirm="Şimdiki oyunun yerini bu kayıt alacak. Kaybetmek istemiyorsan önce boş bir yuvaya kaydet." onPress={() => void load(i)} />
              <ConfirmBtn label="Kaydı sil" confirm="Bu kayıt geri getirilemez." onPress={() => void deleteSlot(i)} />
            </>
          ) : <Btn label="Buraya kaydet" icon="content-save" onPress={() => void saveSlot(i)} />}
        </Card>
      )))}
    </View>
  );
}
