import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { SECTORS } from '@/game/data';
import { date, num, pct, signedPct, signedTl, tl } from '@/game/format';
import { salesTips } from '@/game/sales';
import type { DayLog, Firm } from '@/game/types';
import { useGame, useGameState } from '@/store';
import { LineChart } from '@/ui/Chart';
import { Btn, Card, Row, Section, Sym, T } from '@/ui/kit';
import { TopBar } from '@/ui/TopBar';
import { C, tone } from '@/ui/theme';
import { GuideScreen } from '@/ui/Tutorial';

const sum = (days: DayLog[], key: keyof DayLog) => days.reduce((n, d) => n + d[key], 0);
const TIP = { iyi: { icon: 'arrow-up-bold-circle', color: C.up }, uyari: { icon: 'alert', color: '#8A5B00' }, kotu: { icon: 'alert-circle', color: C.down } } as const;

export default function SalesReport() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const s = useGameState();
  const firm = s.firms.find((f) => f.id === id);
  return (
    <View style={{ flex: 1 }}>
      <TopBar back="Satış raporu" />
      <GuideScreen>
        {s.firms.length > 1 ? (
          <Row style={{ gap: 6, flexWrap: 'wrap' }}>
            <Chip label="Tümü" on={!firm} onPress={() => router.setParams({ id: '' })} />
            {s.firms.map((f) => <Chip key={f.id} label={f.name} on={firm?.id === f.id} onPress={() => router.setParams({ id: f.id })} />)}
          </Row>
        ) : null}
        {!s.firms.length ? <Card><T>Henüz satış yok. İlk işletmeni açınca her günün raporu burada birikir.</T><Btn label="İşletme aç" icon="store-plus" onPress={() => router.push('/yeni')} /></Card> : firm || s.firms.length === 1 ? <FirmReport f={firm ?? s.firms[0]} /> : <AllReport />}
      </GuideScreen>
    </View>
  );
}

const Chip = ({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) => (
  <Pressable accessibilityRole="button" accessibilityState={{ selected: on }} onPress={onPress} style={[st.chip, on && { backgroundColor: C.petrol }]}><T v="label" c={on ? C.sign : C.petrol} numberOfLines={1}>{label}</T></Pressable>
);

function AllReport() {
  const s = useGameState();
  const last7 = s.dayHist.slice(-7);
  const prev7 = s.dayHist.slice(-14, -7);
  const total = (list: typeof last7) => list.reduce((n, d) => n + d.revenue, 0);
  return (
    <>
      <Section title="Bugün" aside={date(s.day)}>
        <Card>
          <Row style={{ gap: 10 }}>
            <View style={{ flex: 1 }}><T v="small">Satış</T><T v="big">{tl(s.today.revenue)}</T></View>
            <View style={{ alignItems: 'flex-end' }}><T v="small">Kâr</T><T v="big" c={tone(s.today.profit)}>{signedTl(s.today.profit)}</T></View>
          </Row>
          {prev7.length === 7 ? <T>Son 7 günün satışı önceki haftaya göre <T v="label" c={tone(total(last7) - total(prev7))}>{signedPct(total(last7) / Math.max(1, total(prev7)) - 1)}</T>.</T> : null}
          {s.dayHist.length > 1 ? <LineChart data={s.dayHist.map((d) => d.revenue)} height={120} color={C.petrol} label="Günlük toplam satış" /> : null}
        </Card>
      </Section>
      <Section title="Şirketlere göre">
        <Card style={{ padding: 0, gap: 0 }}>
          {[...s.firms].sort((a, b) => b.last.revenue - a.last.revenue).map((f, i) => {
            const d = f.days[f.days.length - 1];
            return (
              <Pressable key={f.id} accessibilityRole="button" onPress={() => router.setParams({ id: f.id })} style={[st.row, i > 0 && { borderTopWidth: 1, borderTopColor: C.line }]}>
                <Sym name={SECTORS[f.sector].icon} size={24} color={SECTORS[f.sector].color} />
                <View style={{ flex: 1 }}><T v="label" numberOfLines={1}>{f.name}</T><T v="small">{num(d?.customers ?? 0)} müşteri, {num(d?.sold ?? 0)} {SECTORS[f.sector].unit}</T></View>
                <View style={{ alignItems: 'flex-end' }}><T v="num">{tl(d?.revenue ?? 0)}</T><T v="small" c={tone(d?.profit ?? 0)}>{signedTl(d?.profit ?? 0)}</T></View>
                <Sym name="chevron-right" color={C.muted} />
              </Pressable>
            );
          })}
        </Card>
      </Section>
    </>
  );
}

function FirmReport({ f }: { f: Firm }) {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const S = SECTORS[f.sector];
  const d = f.days[f.days.length - 1];
  // Öneriler pahalı hesaplanır: haftada bir ya da oyuncu bir şeyi değiştirince yenilenir
  const key = [Math.floor(s.day / 7), f.id, f.price, f.marketing, f.staffing, f.wage, f.store, f.branches, f.stage, f.campaign?.id, ...Object.values(f.up), Object.keys(f.exports).length, f.closedDays > 0].join('|');
  const [cache, setCache] = useState(() => ({ key, tips: salesTips(s, f) }));
  if (cache.key !== key) setCache({ key, tips: salesTips(s, f) });
  const { tips } = cache;
  const week = f.days.slice(-7);
  const before = f.days.slice(-14, -7);
  const lostShare = d && d.demand > 0 ? d.lost / d.demand : 0;
  const conv = d && d.customers > 0 ? d.revenue / d.customers : 0;
  return (
    <>
      <Section title={f.name} aside={d ? date(d.day) : undefined}>
        <Card>
          {d ? (
            <>
              <Row style={{ gap: 10 }}>
                <View style={{ flex: 1 }}><T v="small">Satış</T><T v="big">{tl(d.revenue)}</T></View>
                <View style={{ alignItems: 'flex-end' }}><T v="small">Kâr</T><T v="big" c={tone(d.profit)}>{signedTl(d.profit)}</T></View>
              </Row>
              <Row style={{ gap: 8 }}>
                {([[f.sector === 'saglik' ? 'Hasta' : 'Müşteri', num(d.customers)], ['Satılan', `${num(d.sold)} ${S.unit}`], ['Kişi başı ciro', tl(conv)]] as const).map(([k, v]) => <View key={k} style={{ flex: 1 }}><T v="small">{k}</T><T v="num" numberOfLines={1} adjustsFontSizeToFit>{v}</T></View>)}
              </Row>
              {lostShare > 0.03 ? <Row style={{ gap: 6 }}><Sym name="run-fast" color={C.down} /><T v="label" c={C.down} style={{ flex: 1 }}>Talebin {pct(lostShare, 0)} kadarı karşılanamadı: {num(d.lost)} {S.unit} satış kaçtı.</T></Row> : <T v="small">Gelen talebin tamamına yakını karşılandı.</T>}
              {f.days.length > 1 ? <LineChart data={f.days.map((x) => x.revenue)} height={120} color={S.color} label="Son günlerin satışı" /> : null}
              {before.length === 7 ? <T v="small">Son 7 gün {tl(sum(week, 'revenue'))}, önceki 7 gün {tl(sum(before, 'revenue'))} ({signedPct(sum(week, 'revenue') / Math.max(1, sum(before, 'revenue')) - 1)}).</T> : null}
            </>
          ) : <T>İlk gün henüz kapanmadı. Zamanı başlatınca raporun hazırlanır.</T>}
        </Card>
      </Section>
      <Section title="Satışı artırmak için">
        {tips.length ? tips.map((t) => (
          <Card key={t.id} style={{ gap: 8 }}>
            <Row style={{ gap: 10, alignItems: 'flex-start' }}>
              <Sym name={TIP[t.tone].icon} size={24} color={TIP[t.tone].color} />
              <View style={{ flex: 1, gap: 2 }}>
                <T v="label">{t.title}</T>
                <T>{t.body}</T>
                {t.gain ? <T v="small" c={tone(t.gain)}>Tahminî aylık etki {signedTl(t.gain)}</T> : null}
              </View>
            </Row>
            {t.action ? <Btn small label={t.action.label} onPress={() => act(t.action!.run)} /> : null}
          </Card>
        )) : <Card><T>Şu an acil bir iş yok. Kaliteyi yükseltip bir sonraki aşamaya hazırlan.</T></Card>}
      </Section>
      {f.days.length ? (
        <Section title="Gün gün">
          <Card style={{ padding: 0, gap: 0 }}>
            {f.days.slice(-10).reverse().map((x, i) => (
              <Row key={x.day} style={[st.row, i > 0 && { borderTopWidth: 1, borderTopColor: C.line }]}>
                <View style={{ flex: 1 }}><T v="label">{date(x.day)}</T><T v="small">{num(x.customers)} müşteri, {num(x.sold)} {S.unit}</T></View>
                <View style={{ alignItems: 'flex-end' }}><T v="num">{tl(x.revenue)}</T><T v="small" c={tone(x.profit)}>{signedTl(x.profit)}</T></View>
              </Row>
            ))}
          </Card>
        </Section>
      ) : null}
      <Row style={{ gap: 8 }}>
        <Btn label="İçeriyi izle" icon="eye" kind="plain" style={{ flex: 1 }} onPress={() => router.navigate(`/icerisi/${f.id}`)} />
        <Btn label="Kararlar" icon="tune" kind="plain" style={{ flex: 1 }} onPress={() => router.navigate(`/sirket/${f.id}`)} />
      </Row>
    </>
  );
}

const st = StyleSheet.create({
  chip: { minHeight: 44, maxWidth: 180, borderRadius: 8, paddingHorizontal: 12, justifyContent: 'center', backgroundColor: C.card },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 10, minHeight: 52 },
});
