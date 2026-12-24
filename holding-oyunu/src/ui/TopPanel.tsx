import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { create } from 'zustand';

import { financeValue } from '@/game/finance';
import { sitesValue } from '@/game/sites';
import { groupValue } from '@/game/group';
import { ASSETS } from '@/game/data';
import { num, pct, signedPct, signedTl, tl } from '@/game/format';
import { rankIn } from '@/game/rich';
import type { GameState } from '@/game/types';
import { creditLimit, debtOf, firmsValue, investmentsValue, netWorthUsd, termsValue } from '@/game/wealth';
import { play } from '@/sound';

import { Row, Sym } from './kit';
import { C, F } from './theme';

/** Bütün üst çubuklar aynı açık/kapalı durumu paylaşır */
export const usePanel = create<{ open: boolean; toggle: () => void }>((set) => ({ open: false, toggle: () => set((s) => ({ open: !s.open })) }));

const toneOnDark = (x: number) => (x > 0 ? C.upOnDark : x < 0 ? C.downOnDark : '#fff');
const change = (now: number, before: number | undefined) => (before ? now / before - 1 : 0);

/** Her zaman görünen kaydırmalı gösterge şeridi */
export function Ticker({ s }: { s: GameState }) {
  const last = s.dayHist.slice(-7);
  const week = last.reduce((n, d) => n + d.profit, 0);
  const rank = rankIn(s.rich.tr, netWorthUsd(s));
  const oil = s.assets.petrol;
  const gold = s.assets.altin;
  const chips: { icon: string; label: string; value: string; color?: string; to?: '/rapor' | '/piyasa' | '/banka' | '/zirve' }[] = [
    { icon: 'cash-register', label: 'Günlük satış', value: tl(s.today.revenue), to: '/rapor' },
    { icon: 'scale-balance', label: 'Günlük kâr', value: signedTl(s.today.profit), color: toneOnDark(s.today.profit), to: '/rapor' },
    { icon: 'account-group', label: 'Müşteri', value: num(s.today.customers), to: '/rapor' },
    { icon: 'calendar-week', label: 'Son 7 gün', value: signedTl(week), color: toneOnDark(week), to: '/rapor' },
    { icon: 'trophy-outline', label: 'Türkiye sırası', value: rank ? `${rank}.` : 'Liste dışı', to: '/zirve' },
    { icon: 'currency-usd', label: 'Dolar', value: `₺${num(s.macro.fx, 2)}`, to: '/piyasa' },
    { icon: 'gold', label: 'Altın', value: signedPct(change(gold.price, gold.hist[gold.hist.length - 8])), color: toneOnDark(change(gold.price, gold.hist[gold.hist.length - 8])), to: '/piyasa' },
    { icon: 'barrel', label: 'Petrol', value: `$${num(oil.price, 1)}`, to: '/piyasa' },
    { icon: 'percent', label: 'Faiz', value: pct(s.macro.rate), to: '/banka' },
  ];
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -14 }} contentContainerStyle={{ gap: 6, paddingHorizontal: 14 }}>
      {chips.map((c) => (
        <Pressable key={c.label} accessibilityRole="button" accessibilityLabel={`${c.label} ${c.value}`} onPress={() => { play('dokunus'); if (c.to) router.navigate(c.to); }} style={({ pressed }) => [st.chip, pressed && { opacity: 0.7 }]}>
          <Sym name={c.icon} size={17} color={C.sign} />
          <View>
            <Text style={st.chipLabel}>{c.label}</Text>
            <Text style={[st.chipValue, c.color ? { color: c.color } : null]}>{c.value}</Text>
          </View>
        </Pressable>
      ))}
    </ScrollView>
  );
}

function Spark({ data, w, h }: { data: number[]; w: number; h: number }) {
  if (data.length < 2) return null;
  const lo = Math.min(...data);
  const hi = Math.max(...data);
  const y = (v: number) => (hi === lo ? h / 2 : 3 + (1 - (v - lo) / (hi - lo)) * (h - 6));
  const d = data.map((v, i) => `${i ? 'L' : 'M'}${((i / (data.length - 1)) * w).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
  return <Svg width={w} height={h}><Path d={`${d} L${w} ${h} L0 ${h} Z`} fill={C.sign} opacity={0.16} /><Path d={d} stroke={C.sign} strokeWidth={2} fill="none" /></Svg>;
}

/** Açılır ayrıntı: servet nereden geliyor, bu ay nasıl gidiyor, ekonomi ne diyor */
export function Detail({ s, width }: { s: GameState; width: number }) {
  const m = s.month;
  // Şirketlerin ay içi kârı ay sonunda toplanır; o güne kadar tek tek okunur
  const earned = m.profit - m.interest + s.firms.reduce((n, f) => n + f.monthProfit, 0);
  const parts: [string, number, string][] = [
    ['Şirketler', firmsValue(s), '#FFC42E'],
    ['Yatırımlar', investmentsValue(s), '#5EC5B4'],
    ['Grup', groupValue(s), '#D98E5F'],
    ['Siteler', sitesValue(s), '#B07CD8'],
    ['Finans', Math.max(0, financeValue(s)), '#6FCF97'],
    ['Mevduat', s.deposit + termsValue(s), '#8FB8F0'],
    ['Kasa', Math.max(0, s.cash), '#E8F1EE'],
  ];
  const total = parts.reduce((n, [, v]) => n + v, 0) || 1;
  const workers = s.firms.reduce((n, f) => n + f.workers, 0);
  const shops = s.firms.reduce((n, f) => n + 1 + f.branches, 0);
  const cells: [string, string, string?][] = [
    ['Bu ayki ciro', tl(m.revenue)],
    ['Bu ayki kâr', signedTl(earned), toneOnDark(earned)],
    ['Kredi borcu', tl(debtOf(s)), debtOf(s) > 0 ? C.downOnDark : undefined],
    ['Kalan kredi hakkı', tl(Math.max(0, creditLimit(s) - debtOf(s)))],
    ['Şirket / mağaza', `${s.firms.length} / ${shops}`],
    ['Çalışan', num(workers)],
    ['Enflasyon', pct(s.macro.inflation)],
    [ASSETS.petrol.name, `$${num(s.assets.petrol.price, 1)}`],
  ];
  return (
    <Animated.View entering={FadeIn.duration(180)} style={{ gap: 10, paddingTop: 4 }}>
      <View style={{ gap: 5 }}>
        <Row style={{ height: 10, borderRadius: 5, overflow: 'hidden' }}>{parts.map(([k, v, c]) => <View key={k} style={{ width: `${(v / total) * 100}%`, height: 10, backgroundColor: c }} />)}</Row>
        <Row style={{ flexWrap: 'wrap', columnGap: 14, rowGap: 2 }}>
          {parts.map(([k, v, c]) => <Row key={k} style={{ gap: 5 }}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c }} /><Text style={st.note}>{k} {tl(v)}</Text></Row>)}
        </Row>
      </View>
      <View style={st.grid}>
        {cells.map(([k, v, c]) => <View key={k} style={st.cell}><Text style={st.note}>{k}</Text><Text numberOfLines={1} style={[st.cellValue, c ? { color: c } : null]}>{v}</Text></View>)}
      </View>
      {s.dayHist.length > 1 ? (
        <View>
          <Text style={st.note}>Günlük satış, son {s.dayHist.length} gün</Text>
          <Spark data={s.dayHist.map((d) => d.revenue)} w={width} h={42} />
        </View>
      ) : null}
    </Animated.View>
  );
}

const st = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 44, paddingHorizontal: 10, borderRadius: 8, backgroundColor: 'rgba(0, 0, 0, 0.24)' },
  chipLabel: { fontFamily: F.medium, fontSize: 12, lineHeight: 15, color: C.onPetrol },
  chipValue: { fontFamily: F.head, fontSize: 17, lineHeight: 20, color: '#fff', fontVariant: ['tabular-nums'] },
  note: { fontFamily: F.medium, fontSize: 13, lineHeight: 17, color: C.onPetrol },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 6 },
  cell: { width: '50%' },
  cellValue: { fontFamily: F.head, fontSize: 18, lineHeight: 22, color: '#fff', fontVariant: ['tabular-nums'] },
});
