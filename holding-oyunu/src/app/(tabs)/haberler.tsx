import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';

import { daysToReport, inDays, storyLabel } from '@/game/companies';
import { ASSETS, REGIMES, SECTOR_IDS, SECTORS } from '@/game/data';
import { exposure, shippingIndex } from '@/game/firm';
import { num, pct, signedPct } from '@/game/format';
import { scenarioOf } from '@/game/scenarios';
import { STOCK_IDS } from '@/game/stocks';
import type { NewsItem } from '@/game/types';
import { useGameState } from '@/store';
import { change, quoteHist } from '@/ui/change';
import { Btn, Card, Row, Section, Sym, T } from '@/ui/kit';
import { useNationView } from '@/ui/nationView';
import { Chips, Headline, NewsRow } from '@/ui/News';
import { C, tone } from '@/ui/theme';
import { GuideScreen } from '@/ui/Tutorial';

type Filter = 'hepsi' | 'finans' | 'dunya' | 'soylenti' | 'senin' | 'portfoy';
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'hepsi', label: 'Tümü' }, { id: 'finans', label: 'Finans' }, { id: 'portfoy', label: 'Portföyün' }, { id: 'dunya', label: 'Ekonomi ve dünya' }, { id: 'soylenti', label: 'Söylenti' }, { id: 'senin', label: 'Senin şirketlerin' },
];
const MATCH: Record<Exclude<Filter, 'hepsi' | 'portfoy'>, NewsItem['kind'][]> = { finans: ['borsa'], dunya: ['ekonomi', 'piyasa'], soylenti: ['soylenti'], senin: ['sirket', 'zirve', 'rakip'] };
const PAGE = 15;

/** Son haftanın en çok ses getiren haberi */
function leadOf(news: NewsItem[], day: number): NewsItem | undefined {
  const weight = (n: NewsItem) => Math.max(0, ...(n.moves ?? []).map((m) => Math.abs(m.r))) + (n.kind === 'ekonomi' || n.kind === 'zirve' ? 0.12 : n.kind === 'piyasa' ? 0.05 : n.kind === 'soylenti' ? -1 : 0) - (day - n.day) * 0.012;
  return news.slice(0, 30).filter((n) => day - n.day <= 10).sort((a, b) => weight(b) - weight(a))[0] ?? news[0];
}

export default function News() {
  const s = useGameState();
  const [filter, setFilter] = useState<Filter>('hepsi');
  const [shown, setShown] = useState(PAGE);
  const saga = scenarioOf(s);
  const oil = change(quoteHist(s, 'petrol'), 90);
  const hit = (s.firms.length ? [...new Set(s.firms.map((f) => f.sector))] : SECTOR_IDS).map((id) => ({ id, x: exposure(id, 'petrol') * 10 * oil })).sort((a, b) => Math.abs(b.x) - Math.abs(a.x)).slice(0, 4);
  const fx = change(s.macro.fxHist, 30);
  const lead = useMemo(() => leadOf(s.news, s.day), [s.news, s.day]);
  const list = s.news.filter((n) => (filter === 'hepsi' ? n !== lead : filter === 'portfoy' ? n.moves?.some((m) => s.positions[m.id]) : MATCH[filter].includes(n.kind)));
  const reports = STOCK_IDS.map((id) => ({ id, d: daysToReport(s.day, id) })).sort((a, b) => a.d - b.d).slice(0, 3);
  const facts: [string, string][] = [
    ['Ekonomi', REGIMES[s.macro.regime].label],
    ['Enflasyon', pct(s.macro.inflation)],
    ['Faiz', pct(s.macro.rate)],
    ['Dolar', `₺${num(s.macro.fx, 2)} (${signedPct(fx)})`],
    ['Petrol', `$${num(s.assets.petrol.price, 1)}`],
    ['Navlun', `%${num(shippingIndex(s) * 100)}`],
  ];
  return (
    <GuideScreen>
      {lead ? <Headline n={lead} /> : null}
      {saga ? <SagaCard name={saga.name} icon={saga.icon} hint={saga.hint} days={s.day - (s.saga?.from ?? s.day)} war={!!s.nations?.war} /> : null}
      <Section title="Haber akışı">
        <Chips items={FILTERS} value={filter} onChange={(f) => { setFilter(f); setShown(PAGE); }} />
        <Card style={{ gap: 0, paddingVertical: 2 }}>
          {list.length === 0 ? <T style={{ paddingVertical: 14 }}>{filter === 'portfoy' ? 'Elindeki yatırımlarla ilgili haberler burada toplanır.' : 'Bu başlıkta henüz haber yok.'}</T> : list.slice(0, shown).map((n, i) => <NewsRow key={n.id} n={n} first={i === 0} still={i > 0} />)}
        </Card>
        {list.length > shown ? <Btn kind="plain" label="Daha eski haberler" onPress={() => setShown((x) => x + PAGE)} /> : null}
      </Section>
      <Section title="Ajanda">
        <Card style={{ gap: 0, paddingVertical: 4 }}>
          {s.stories.map((x) => (
            <AgendaRow key={x.id} icon="timer-sand" title={ASSETS[x.asset].name} body={storyLabel(x)} to={x.asset} />
          ))}
          {reports.map((r) => <AgendaRow key={r.id} icon="file-chart-outline" title={ASSETS[r.id].name} body={`Bilanço ${inDays(r.d)}`} to={r.id} />)}
        </Card>
      </Section>
      <Section title="Petrol ne yapıyor?" aside={`3 ayda ${signedPct(oil, 0)}`}>
        <Card>
          <T>{oil > 0.05 ? 'Akaryakıt pahalandı: nakliye, enerji ve plastik kullanan herkesin gideri arttı.' : oil < -0.05 ? 'Akaryakıt ucuzladı: nakliyesi ve enerjisi yüksek işler rahatladı.' : 'Petrol sakin. Sert hareket ederse ilk etkilenecekler:'}</T>
          {hit.map(({ id, x }) => <Row key={id} style={{ justifyContent: 'space-between' }}><T v="label">{SECTORS[id].name}</T><T v="num" c={tone(-x)}>{Math.abs(oil) > 0.05 ? `gider ${signedPct(x)}` : `her +%10’da gider ${signedPct(exposure(id, 'petrol'))}`}</T></Row>)}
          <T v="small">Oranlar ciroya göredir.</T>
        </Card>
      </Section>
      <Section title="Göstergeler">
        <Card style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 0, rowGap: 12 }}>
          {facts.map(([k, v]) => <View key={k} style={{ width: '50%', paddingRight: 8 }}><T v="small">{k}</T><T v="num" style={{ fontSize: 20 }}>{v}</T></View>)}
        </Card>
      </Section>
    </GuideScreen>
  );
}

/** Süren dünya gündemi */
function SagaCard({ name, icon, hint, days, war }: { name: string; icon: string; hint: string; days: number; war: boolean }) {
  return (
    <Card style={{ backgroundColor: C.sign }}>
      <Row style={{ gap: 12, alignItems: 'flex-start' }}>
        <Sym name={icon} size={30} color={C.ink} />
        <View style={{ flex: 1 }}><T v="label">Dünya gündemi: {name}</T><T v="small" c={C.ink}>{days < 1 ? 'Bugün başladı' : `${days} gündür sürüyor`}. Ne zaman biteceği belli değil.</T><T c={C.ink}>{hint}</T></View>
      </Row>
      {war ? <Btn kind="plain" icon="sword-cross" label="Savaşın seyrini değiştir" onPress={() => { useNationView.getState().show('savas'); router.navigate('/devlet'); }} /> : null}
    </Card>
  );
}

function AgendaRow({ icon, title, body, to }: { icon: string; title: string; body: string; to: string }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push(`/varlik/${to}`)} style={({ pressed }) => pressed && { opacity: 0.6 }}>
      <Row style={{ gap: 12, minHeight: 52, paddingVertical: 6 }}>
        <Sym name={icon} size={22} color={C.petrol} />
        <View style={{ flex: 1 }}><T v="label">{title}</T><T v="small">{body}</T></View>
        <Sym name="chevron-right" size={20} color={C.muted} />
      </Row>
    </Pressable>
  );
}
