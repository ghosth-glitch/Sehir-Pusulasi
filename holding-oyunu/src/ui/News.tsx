import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ASSETS } from '@/game/data';
import { date, signedPct } from '@/game/format';
import type { NewsItem } from '@/game/types';
import { play } from '@/sound';

import { Art } from './art';
import { Row, Sym, T } from './kit';
import { newsArt } from './newsArt';
import { C, F } from './theme';

export const KIND: Record<NewsItem['kind'], string> = { ekonomi: 'Ekonomi', piyasa: 'Dünya', borsa: 'Finans', soylenti: 'Söylenti', sirket: 'Şirketin', zirve: 'Zirve', rakip: 'Rakip' };
const TONE = { iyi: C.up, kotu: C.down, notr: C.sign };

/** Haberin oynattığı fiyatlar; dokununca o yatırımın sayfası açılır */
export function Moves({ n, dark = false, max = 3 }: { n: NewsItem; dark?: boolean; max?: number }) {
  if (!n.moves?.length) return null;
  return (
    <Row style={{ flexWrap: 'wrap', gap: 6, paddingTop: 4 }}>
      {n.moves.slice(0, max).map((m) => (
        <Pressable
          key={m.id}
          accessibilityRole="button"
          accessibilityLabel={`${ASSETS[m.id].name} ${signedPct(m.r)}`}
          hitSlop={6}
          onPress={() => { play('dokunus'); router.push(`/varlik/${m.id}`); }}
          style={({ pressed }) => [st.move, dark && { backgroundColor: 'rgba(255, 255, 255, 0.12)' }, pressed && { opacity: 0.6 }]}
        >
          <T v="small" c={dark ? '#fff' : C.ink}>{ASSETS[m.id].name}</T>
          <T v="num" style={{ fontSize: 15, lineHeight: 18 }} c={m.r >= 0 ? (dark ? C.upOnDark : C.up) : dark ? C.downOnDark : C.down}>{signedPct(m.r)}</T>
        </Pressable>
      ))}
    </Row>
  );
}

export function NewsRow({ n, first, still = true }: { n: NewsItem; first: boolean; still?: boolean }) {
  return (
    <Row style={{ gap: 12, alignItems: 'flex-start', paddingVertical: 12, borderTopWidth: first ? 0 : 1, borderTopColor: C.line }}>
      <View style={[st.thumb, { borderBottomColor: TONE[n.tone] }]}><Art name={newsArt(n)} size={56} still={still} /></View>
      <View style={{ flex: 1, gap: 2 }}>
        <T v="small">{KIND[n.kind]} · {date(n.day)}</T>
        <T v="label" style={n.kind === 'soylenti' ? { fontStyle: 'italic' } : undefined}>{n.title}</T>
        <T v="small">{n.body}</T>
        <Moves n={n} />
      </View>
    </Row>
  );
}

/** Gazetenin ilk sayfası */
export function Headline({ n }: { n: NewsItem }) {
  return (
    <View style={st.lead}>
      <View style={st.leadArt}><Art name={newsArt(n)} size={150} /></View>
      <View style={{ padding: 14, gap: 4 }}>
        <T v="small" c={C.sign}>{KIND[n.kind]} · {date(n.day)}</T>
        <T style={st.leadTitle}>{n.title}</T>
        <T c={C.onPetrol}>{n.body}</T>
        <Moves n={n} dark max={4} />
      </View>
    </View>
  );
}

export function Chips<K extends string>({ items, value, onChange }: { items: { id: K; label: string }[]; value: K; onChange: (id: K) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -14 }} contentContainerStyle={{ gap: 6, paddingHorizontal: 14 }}>
      {items.map((x) => {
        const on = x.id === value;
        return (
          <Pressable key={x.id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => { play('dokunus'); onChange(x.id); }} style={[st.chip, on && { backgroundColor: C.petrol, borderColor: C.petrol }]}>
            <T v="label" c={on ? '#fff' : C.petrol}>{x.label}</T>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** Tek satırlık son dakika bandı */
export function Breaking({ n }: { n: NewsItem }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => router.navigate('/haberler')} style={({ pressed }) => [st.breaking, pressed && { opacity: 0.8 }]}>
      <View style={st.tag}><T style={{ fontFamily: F.bold, fontSize: 15, lineHeight: 18, color: '#fff' }}>Son haber</T></View>
      <T v="label" c="#fff" numberOfLines={2} style={{ flex: 1, paddingVertical: 8 }}>{n.title}</T>
      <Sym name="chevron-right" size={22} color={C.sign} />
    </Pressable>
  );
}

const st = StyleSheet.create({
  thumb: { width: 60, height: 60, borderRadius: 10, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: C.soft, borderBottomWidth: 4 },
  move: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 32, paddingHorizontal: 9, borderRadius: 6, backgroundColor: C.soft },
  lead: { backgroundColor: C.petrol, borderRadius: 14, overflow: 'hidden' },
  leadArt: { height: 160, alignItems: 'center', justifyContent: 'center', backgroundColor: '#DCEAE5', borderBottomWidth: 5, borderBottomColor: C.sign },
  leadTitle: { fontFamily: F.bold, fontSize: 27, lineHeight: 30, color: '#fff' },
  chip: { minHeight: 44, paddingHorizontal: 14, borderRadius: 8, borderWidth: 1, borderColor: C.line, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center' },
  breaking: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, borderRadius: 10, overflow: 'hidden', backgroundColor: C.petrol, paddingRight: 8 },
  tag: { alignSelf: 'stretch', justifyContent: 'center', paddingHorizontal: 10, backgroundColor: C.down },
});
