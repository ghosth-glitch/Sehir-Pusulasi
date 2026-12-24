import { Image } from 'expo-image';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { CAMPAIGNS, SECTORS, STORE_SIZES } from '@/game/data';
import { closeBranch, growStore, openBranch, startCampaign } from '@/game/engine';
import { branchCost, campaignCost, forecastMonth, maxBranches, storeUpCost } from '@/game/firm';
import { num, pct, signedTl, tl } from '@/game/format';
import type { CampaignId, Firm } from '@/game/types';
import { campaignOf, WORDING } from '@/game/wording';
import { useGame, useGameState } from '@/store';
import { Btn, Card, ConfirmBtn, Row, Section, Sym, T } from '@/ui/kit';
import { PlantFloor } from '@/ui/sim/PlantFloor';
import { ROOM_ART } from '@/ui/sim/roomArt';
import { ShopFloor } from '@/ui/sim/ShopFloor';
import { C, tone } from '@/ui/theme';
import { TopBar } from '@/ui/TopBar';
import { GuideScreen, ScrollHere } from '@/ui/Tutorial';

type Place = 'magaza' | 'uretim';

export default function Inside() {
  const { id, yer } = useLocalSearchParams<{ id: string; yer?: Place }>();
  const s = useGameState();
  const speed = useGame((x) => x.speed);
  const setSpeed = useGame((x) => x.setSpeed);
  const [place, setPlace] = useState<Place>(yer === 'uretim' ? 'uretim' : 'magaza');
  const [zoom, setZoom] = useState(false);
  const { width: screen } = useWindowDimensions();
  const f = s.firms.find((x) => x.id === id);
  if (!f) return <Redirect href="/" />;
  const S = SECTORS[f.sector];
  const plant = f.stage >= 1;
  const shown: Place = plant ? place : 'magaza';
  const base = Math.min(620, screen) - 28;
  const width = zoom ? Math.round(base * 1.7) : base;
  const day = f.days[f.days.length - 1];
  const live = speed > 0;
  const unit = S.unit[0].toLocaleUpperCase('tr-TR') + S.unit.slice(1);
  const stats: [string, string, string?][] = shown === 'magaza'
    ? [[f.sector === 'saglik' ? 'Hasta' : 'Müşteri', num(day?.customers ?? 0)], [unit, num(day?.sold ?? 0)], ['Kaçan', num(day?.lost ?? 0), day && day.lost > day.demand * 0.05 ? C.down : undefined], ['Ciro', tl(day?.revenue ?? 0)]]
    : [[unit, num(f.last.produced)], ['Kapasite', num(f.last.capacity)], ['Doluluk', pct(f.last.capacity ? Math.min(1, f.last.produced / f.last.capacity) : 0, 0)], ['Çalışan', num(f.workers)]];
  return (
    <View style={{ flex: 1 }}>
      <TopBar back={f.name} />
      <GuideScreen>
        <View style={{ gap: 10 }}>
          <ScrollHere key={f.store} />
          <Row style={{ gap: 8 }}>
            {(['magaza', 'uretim'] as const).map((k) => {
              const on = shown === k;
              const locked = k === 'uretim' && !plant;
              return (
                <Pressable key={k} accessibilityRole="button" accessibilityState={{ selected: on, disabled: locked }} disabled={locked} onPress={() => setPlace(k)} style={[st.tab, on && { backgroundColor: C.petrol }, locked && { opacity: 0.55 }]}>
                  <Sym name={locked ? 'lock' : k === 'magaza' ? (S.service ? 'door-open' : 'storefront') : S.service ? S.icon : 'factory'} size={18} color={on ? C.sign : C.petrol} />
                  <T v="title" numberOfLines={1} c={on ? C.sign : C.petrol} style={{ flexShrink: 1, fontSize: 18 }}>{k === 'magaza' ? S.shop : S.plant}</T>
                </Pressable>
              );
            })}
          </Row>
          <View style={st.stage}>
            <ScrollView horizontal scrollEnabled={zoom} showsHorizontalScrollIndicator={zoom}>
              {shown === 'magaza' ? <ShopFloor key={`${f.id}-${f.store}`} firm={f} width={width} cpi={s.macro.cpi} live={live} /> : <PlantFloor key={`${f.id}-${f.stage}`} firm={f} width={width} live={live} />}
            </ScrollView>
            <Pressable accessibilityRole="button" accessibilityLabel={zoom ? 'Uzaklaştır' : 'Yakınlaştır'} onPress={() => setZoom(!zoom)} style={st.zoom}><Sym name={zoom ? 'magnify-minus-outline' : 'magnify-plus-outline'} size={22} color={C.sign} /></Pressable>
          </View>
          {!live ? <Btn label="Zamanı başlat" icon="play" onPress={() => setSpeed(1)} /> : null}
          <Row style={st.stats}>
            {stats.map(([k, v, c]) => <View key={k} style={{ flex: 1 }}><T v="small">{k}</T><T v="num" c={c} numberOfLines={1} adjustsFontSizeToFit>{v}</T></View>)}
          </Row>
          {shown === 'uretim' ? <T v="small">İşin hızı doluluğa göre değişir.{f.stage < 4 ? ` “${S.stages[f.stage < 2 ? 2 : 4]}” aşamasına geçince burası da büyür.` : ''}</T> : null}
        </View>
        {shown === 'magaza' ? <Growth f={f} /> : (
          <Section title={S.service ? 'Kapasiteyi büyüt' : 'Üretimi büyüt'}>
            <Card>
              <T>{f.last.demand > f.last.capacity * 0.97 ? 'Talep kapasiteyi aşıyor: kapasite eklemek doğrudan satışa döner.' : 'Kapasite talebe yetiyor: önce müşteri çekmeye bak.'}</T>
              <Btn label="Kapasite, Ar-Ge ve otomasyon" icon="cog" kind="plain" onPress={() => router.navigate(`/sirket/${f.id}`)} />
            </Card>
          </Section>
        )}
        <Btn label="Günlük satış raporu" icon="chart-bar" kind="plain" onPress={() => router.push(`/rapor?id=${f.id}`)} />
      </GuideScreen>
    </View>
  );
}

function Growth({ f }: { f: Firm }) {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const { cpi } = s.macro;
  const { shop } = SECTORS[f.sector];
  const words = WORDING[f.sector];
  const next = STORE_SIZES[f.store + 1];
  const cost = next ? storeUpCost(f, cpi) : 0;
  const branch = branchCost(f, cpi);
  const most = maxBranches(f);
  // Büyütmenin aylık kâra etkisi, hamle denenerek hesaplanır
  const gainOf = (move: typeof growStore) => {
    const r = move({ ...s, cash: 1e18 }, f.id);
    if (!r.ok) return 0;
    const g = r.state.firms.find((x) => x.id === f.id);
    return g ? forecastMonth(r.state, g).profit - forecastMonth(s, f).profit : 0;
  };
  const gain = next ? gainOf(growStore) : 0;
  return (
    <>
      <Section title={`Büyüt: ${shop}`} aside={STORE_SIZES[f.store].label}>
        <Card>
          <Row style={{ gap: 6 }}>
            {STORE_SIZES.map((z, i) => (
              <View key={z.label} style={{ flex: 1, gap: 4 }}>
                <View style={[st.size, i === f.store && { borderColor: C.sign }]}>
                  <Image source={ROOM_ART[`${f.sector}-m${i}`]} contentFit="cover" style={[StyleSheet.absoluteFill, i > f.store && { opacity: 0.45 }]} />
                  {i > f.store ? <View style={st.lock}><Sym name="lock" size={14} color="#fff" /></View> : i < f.store ? <View style={[st.lock, { backgroundColor: C.up }]}><Sym name="check" size={14} color="#fff" /></View> : null}
                </View>
                <T v="small" c={i === f.store ? C.ink : undefined} style={{ textAlign: 'center' }}>{z.label}</T>
              </View>
            ))}
          </Row>
          {next ? (
            <>
              <T>{words.bigger} Bugünkü talebe göre aylık etkisi <T v="label" c={tone(gain)}>{signedTl(gain)}</T>.</T>
              <Btn label={s.cash >= cost ? `${next.label} boya geç: ${tl(cost)}` : `${next.label} boy için ${tl(cost - s.cash)} eksik`} icon="store-plus" disabled={s.cash < cost} onPress={() => act((g) => growStore(g, f.id))} />
            </>
          ) : <T>En büyük boydasın. Büyümenin yolu artık şubeler.</T>}
        </Card>
      </Section>
      <Section title="Şubeler" aside={most ? `${f.branches}/${most}` : undefined}>
        <Card>
          {f.store < 1 ? <Row style={{ gap: 10 }}><Sym name="lock" color={C.muted} /><T style={{ flex: 1 }}>{shop} “{STORE_SIZES[1].label}” boya gelince şube açabilirsin.</T></Row> : (
            <>
              <T>{words.branch} {f.branches >= most ? 'Yeni şube hakkı için burayı ya da şirketin aşamasını büyüt.' : 'Hepsinin kirası ve personeli ayrıdır.'}</T>
              <Btn label={`Şube aç: ${tl(branch)}`} icon="store-marker" kind="plain" disabled={s.cash < branch || f.branches >= most} onPress={() => act((g) => openBranch(g, f.id))} />
              {f.branches > 0 ? <ConfirmBtn label="Bir şube kapat" confirm="Şubenin eşyası düşük bedelle satılır, kirası ve personeli düşer." onPress={() => act((g) => closeBranch(g, f.id))} /> : null}
            </>
          )}
        </Card>
      </Section>
      <Section title="Kampanyalar" aside={f.campaign ? `${campaignOf(f.sector, f.campaign.id).name}: ${Math.max(0, f.campaign.until - s.day)} gün` : undefined}>
        <Card>
          {(Object.keys(CAMPAIGNS) as CampaignId[]).map((id) => {
            const K = campaignOf(f.sector, id);
            const price = campaignCost(f, id, cpi);
            const wait = (f.cooldowns[id] ?? 0) - s.day;
            const on = f.campaign?.id === id;
            return (
              <Row key={id} style={{ gap: 10 }}>
                <Sym name={K.icon} size={26} color={on ? C.up : C.petrol} />
                <View style={{ flex: 1 }}><T v="label">{K.name}</T><T v="small">{K.desc}</T></View>
                <Btn small label={on ? 'Sürüyor' : wait > 0 ? `${wait} gün` : tl(price)} disabled={!!f.campaign || wait > 0 || s.cash < price} onPress={() => act((g) => startCampaign(g, f.id, id))} style={{ minWidth: 84 }} />
              </Row>
            );
          })}
        </Card>
      </Section>
      <T v="small">{words.scene} Aşaman: {SECTORS[f.sector].stages[f.stage]}.</T>
    </>
  );
}

const st = StyleSheet.create({
  tab: { flex: 1, minHeight: 48, borderRadius: 8, paddingHorizontal: 8, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: C.card },
  stage: { borderRadius: 12, overflow: 'hidden', backgroundColor: '#0F4442' },
  zoom: { position: 'absolute', right: 8, top: 8, width: 44, height: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(8, 43, 42, 0.8)', zIndex: 4000 },
  stats: { gap: 8, backgroundColor: C.card, borderRadius: 10, padding: 12 },
  size: { aspectRatio: 0.9, borderRadius: 8, overflow: 'hidden', borderWidth: 3, borderColor: 'transparent', backgroundColor: '#0F4442' },
  lock: { position: 'absolute', right: 3, top: 3, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(8, 43, 42, 0.8)' },
});
