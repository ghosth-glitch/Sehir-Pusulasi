import { Modal, ScrollView, StyleSheet, View } from 'react-native';

import { ASSETS } from '@/game/data';
import { closeYearReport } from '@/game/engine';
import { pct, signedPct, signedTl, tl, usd } from '@/game/format';
import type { MonthRecord } from '@/game/types';
import { useGame } from '@/store';

import { Art } from './art';
import { Btn, Card, Row, Sym, T } from './kit';
import { C, tone } from './theme';

/** Yıl sonunda zamanı durduran özet */
export function YearReportModal() {
  const r = useGame((s) => s.game?.yearReport ?? null);
  const holding = useGame((s) => s.game?.holdingName);
  const act = useGame((s) => s.act);
  if (!r) return null;
  const close = () => void act(closeYearReport);
  const growth = r.worthFrom > 0 ? r.worthTo / r.worthFrom - 1 : 0;
  const lines: [string, string, string?][] = [
    ['Ciro', tl(r.revenue)],
    ['İhracat', tl(r.exportRevenue)],
    ['Kâr', signedTl(r.profit), tone(r.profit)],
    ['Ödenen vergi', tl(r.tax)],
    ['Enflasyon', pct(r.inflation)],
  ];
  if (r.bestFirm) lines.push(['En iyi şirket', r.bestFirm]);
  if (r.bestAsset) lines.push(['Yılın yatırımı', `${ASSETS[r.bestAsset].name} ${signedPct(r.bestAssetGain, 0)}`]);
  return (
    <Modal transparent animationType="fade" onRequestClose={close}>
      <View style={st.shade}>
        <View style={st.sheet}>
          <View style={st.head}>
            <Art name="kupa" size={72} fallback="trophy" />
            <View style={{ flex: 1 }}>
              <T v="small" c={C.onPetrol} numberOfLines={1}>{holding}</T>
              <T v="title" c={C.sign} style={{ fontSize: 26, lineHeight: 30 }}>{r.year}. yılı kapattın</T>
            </View>
          </View>
          <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
            <Row style={{ justifyContent: 'space-between', gap: 8 }}>
              <View style={{ flexShrink: 1 }}>
                <T v="small">Net servet</T>
                <T v="big">{usd(r.worthTo)}</T>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <T v="num" c={tone(growth)} style={{ fontSize: 22 }}>{signedPct(growth, 0)}</T>
                <T v="small">{usd(r.worthFrom)} idi</T>
              </View>
            </Row>
            <View style={{ gap: 6 }}>
              {lines.map(([k, v, c]) => (
                <Row key={k} style={{ justifyContent: 'space-between', gap: 10 }}>
                  <T>{k}</T>
                  <T v="num" c={c} numberOfLines={1} style={{ flexShrink: 1 }}>{v}</T>
                </Row>
              ))}
            </View>
            <T v="small">{r.rankTr === null ? 'Türkiye 100 listesinin dışındasın; sınırı Zirve sekmesinden izle.' : `Türkiye 100 listesinde ${r.rankTr}. sıradasın.`}</T>
            <Btn label="Yeni yıla başla" icon="calendar-arrow-right" onPress={close} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

/** Ay kapanınca ana ekranda duran, zamanı kesmeyen küçük özet */
export function MonthStrip({ last, prev }: { last: MonthRecord; prev: MonthRecord | undefined }) {
  const diff = prev ? last.profit - prev.profit : 0;
  const cells: [string, string, string?][] = [['Ciro', tl(last.revenue)], ['İhracat', tl(last.exportRevenue)], ['Kâr', signedTl(last.profit), tone(last.profit)], ['Vergi', tl(last.tax)]];
  return (
    <Card style={{ gap: 8 }}>
      <Row style={{ gap: 8 }}>
        <Sym name={diff >= 0 ? 'trending-up' : 'trending-down'} color={tone(diff)} />
        <T v="label" style={{ flex: 1 }}>{!prev ? 'İlk ayın kapandı' : diff >= 0 ? `Kâr geçen aydan ${tl(diff)} fazla` : `Kâr geçen aydan ${tl(-diff)} az`}</T>
      </Row>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 6 }}>
        {cells.map(([k, v, c]) => (
          <View key={k} style={{ width: '50%', paddingRight: 8 }}>
            <T v="small">{k}</T>
            <T v="num" c={c} numberOfLines={1}>{v}</T>
          </View>
        ))}
      </View>
    </Card>
  );
}

const st = StyleSheet.create({
  shade: { flex: 1, backgroundColor: 'rgba(8,28,26,0.72)', alignItems: 'center', justifyContent: 'center', padding: 16 },
  sheet: { width: '100%', maxWidth: 440, maxHeight: '92%', backgroundColor: C.card, borderRadius: 16, overflow: 'hidden' },
  head: { backgroundColor: C.petrol, padding: 16, gap: 12, flexDirection: 'row', alignItems: 'center' },
});
