import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { tl, usd } from '@/game/format';
import { goalReward, GOALS } from '@/game/goals';
import { shareOf } from '@/game/group';
import { rankIn } from '@/game/rich';
import type { Rich } from '@/game/types';
import { netWorthUsd } from '@/game/wealth';
import { useGameState } from '@/store';
import { Art } from '@/ui/art';
import { Btn, Card, Meter, Row, Section, Sym, T } from '@/ui/kit';
import { C } from '@/ui/theme';
import { GuideScreen } from '@/ui/Tutorial';

type Entry = Rich & { me?: boolean };

export default function Summit() {
  const s = useGameState();
  const [tab, setTab] = useState<'tr' | 'world'>('tr');
  const [all, setAll] = useState(false);
  const worth = netWorthUsd(s);
  const list = s.rich[tab];
  const rank = rankIn(list, worth);
  const entries: Entry[] = rank === null ? list : [...list.slice(0, rank - 1), { name: s.holdingName, field: `Senin holdingin, ${s.playerName}`, worth, me: true }, ...list.slice(rank - 1)].slice(0, 100);
  const floor = list[list.length - 1].worth;
  // Kısa görünüm: ilk 10 ve oyuncunun çevresi
  const shown = entries.map((e, i) => ({ e, n: i + 1 })).filter(({ n }) => all || n <= 10 || (rank !== null && Math.abs(n - rank) <= 2));
  const target = rank === null ? list[list.length - 1] : rank > 1 ? list[rank - 2] : null;
  return (
    <GuideScreen>
      <Row style={st.tabs}>
        {(['tr', 'world'] as const).map((k) => (
          <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: tab === k }} onPress={() => { setTab(k); setAll(false); }} style={[st.tab, tab === k && { backgroundColor: C.petrol }]}>
            <T v="title" c={tab === k ? C.sign : C.petrol}>{k === 'tr' ? 'Türkiye 100' : 'Dünya 100'}</T>
          </Pressable>
        ))}
      </Row>
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <Art name="kupa" size={72} fallback="trophy" />
          <View style={{ flex: 1 }}><T v="small">Sıran</T><T v="big">{rank ?? 'Liste dışı'}</T></View>
          <View style={{ alignItems: 'flex-end' }}><T v="small">Servetin</T><T v="big">{usd(worth)}</T></View>
        </Row>
        {rank === null ? (
          <Meter label={`Listeye giriş sınırı ${usd(floor)}`} value={Math.max(0, (worth / floor) * 100)} color={C.petrol} />
        ) : target ? (
          <T>Bir üst sıra için {target.name} geçilmeli: {usd(target.worth - worth)} fark var.</T>
        ) : <T v="label">Zirvedesin. Şimdi orada kalmaya bak.</T>}
      </Card>
      <Btn label={s.group.length ? `Holding grubu · ${s.group.length} şirket` : 'Holding grubu: şirket satın al'} icon="domain" onPress={() => router.push('/grup')} />
      <Card style={{ padding: 0, gap: 0 }}>
        {shown.map(({ e, n }, i) => (
          <Pressable key={`${e.name}-${n}`} accessibilityRole={tab === 'tr' && !e.me ? 'button' : undefined} disabled={tab !== 'tr' || e.me} onPress={() => router.push({ pathname: '/grup', params: { ad: e.name } })} style={[st.row, i > 0 && { borderTopWidth: 1, borderTopColor: C.line }, e.me && { backgroundColor: C.sign }]}>
            <T v="num" style={{ width: 34 }}>{n}</T>
            <View style={{ flex: 1 }}>
              <T v="label" numberOfLines={1}>{e.name}</T>
              <T v="small" c={e.me ? C.ink : undefined} numberOfLines={1}>{e.field}{!e.me && tab === 'tr' && shareOf(s, e.name) ? ` · payın %${Math.round(shareOf(s, e.name) * 100)}` : ''}</T>
            </View>
            <T v="num">{usd(e.worth)}</T>
            {tab === 'tr' && !e.me ? <Sym name="chevron-right" size={18} color={C.muted} /> : null}
          </Pressable>
        ))}
        <Pressable accessibilityRole="button" onPress={() => setAll(!all)} style={st.more}>
          <T v="label" c={C.petrol}>{all ? 'Kısalt' : 'Listenin tamamı'}</T>
        </Pressable>
      </Card>
      <T v="small">Listedeki şirketlerin tamamı hayal ürünüdür.</T>
      <Row style={{ gap: 8 }}>
        <Btn label="İstatistikler" icon="chart-box-outline" kind="plain" style={{ flex: 1 }} onPress={() => router.push('/istatistik')} />
        <Btn label="Yaşam tarzı" icon="sail-boat" kind="plain" style={{ flex: 1 }} onPress={() => router.push('/yasam')} />
      </Row>
      <Section title="Hedefler" aside={`${s.goals.length}/${GOALS.length}`}>
        <Card style={{ gap: 8 }}>
          {GOALS.map((g) => {
            const ok = s.goals.includes(g.id);
            return <Row key={g.id} style={{ gap: 10 }}><Sym name={ok ? 'check-circle' : 'circle-outline'} color={ok ? C.up : C.muted} /><T c={ok ? C.muted : C.ink} style={{ flex: 1 }}>{g.title}</T>{g.reward ? <T v="small">{ok ? 'alındı' : tl(goalReward(g, s.macro.cpi))}</T> : null}</Row>;
          })}
        </Card>
      </Section>
    </GuideScreen>
  );
}

const st = StyleSheet.create({
  tabs: { gap: 8 },
  tab: { flex: 1, minHeight: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: C.card },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 9 },
  more: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderTopWidth: 1, borderTopColor: C.line },
});
