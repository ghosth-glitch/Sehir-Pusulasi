import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { compact, pct, signedTl, tl } from '@/game/format';
import { LOOKS, MEDAL_AT, MEDAL_NAMES, medalOf, MEDALS } from '@/game/global';
import { addFeature, ADS, CREW, FEATURE_ODDS, featureCost, sellSite, serverNeeded, serverRent, SERVERS, setLook, siteAdvice, siteCeiling, siteHappy, siteMonth, SITES, siteValue, tuneSite } from '@/game/sites';
import { adWait } from '@/game/worldAd';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { LineChart } from '@/ui/Chart';
import { Btn, Card, ConfirmBtn, Meter, Row, Screen, Section, Stepper, Sym, T } from '@/ui/kit';
import { Chips } from '@/ui/News';
import { SitePreview } from '@/ui/SitePreview';
import { DealsTab, LookPicker, WorldTab } from '@/ui/SiteWorld';
import { TopBar } from '@/ui/TopBar';
import { C, tone } from '@/ui/theme';

const PROMO = ['Yok', 'Az', 'Orta', 'Yoğun'];

type Tab = 'yonet' | 'dunya' | 'anlasma';
const TABS: { id: Tab; label: string }[] = [{ id: 'yonet', label: 'Yönet' }, { id: 'dunya', label: 'Dünya' }, { id: 'anlasma', label: 'Ajans ve ünlüler' }];

export default function SiteScreen() {
  const { id, yeni } = useLocalSearchParams<{ id: string; yeni?: string }>();
  const [tab, setTab] = useState<Tab>('yonet');
  const s = useGameState();
  const act = useGame((g) => g.act);
  const x = s.sites.find((y) => y.id === id);
  if (!x) return <Redirect href="/siteler" />;
  const m = siteMonth(s, x);
  const tip = siteAdvice(x);
  const srv = SERVERS[x.server];
  const load = (x.users / srv.cap) * 100;
  const cost = featureCost(s, x);
  const bigger = serverNeeded(x);
  const step = (key: 'crew' | 'promo' | 'server', top: number) => ({
    canDown: x[key] > 0, canUp: x[key] < top, onStep: (d: -1 | 1) => void act((g) => tuneSite(g, x.id, { [key]: x[key] + d })),
  });
  const lines: [string, number][] = [['Reklam ve komisyon geliri', m.revenue - m.members], ['Sunucu kirası', -m.server], ['Ekip', -m.crew], ['Tanıtım', -m.promo]];
  if (m.members > 0) lines.splice(1, 0, ['Plus üyelik geliri', m.members]);
  if (m.office > 0) lines.push(['Yurt dışı ofisleri', -m.office]);
  const medal = medalOf(x);
  return (
    <View style={{ flex: 1 }}>
      <TopBar back={x.name} />
      <Screen>
        {yeni && s.day - x.since < 3 ? (
          <Card style={{ backgroundColor: '#E3EEFC' }}><Row style={{ gap: 10 }}><Art name="olay-site_yayin" size={128} fallback="rocket-launch" /><View style={{ flex: 1 }}><T v="title">{x.name} yayında!</T><T>Aşağıda ziyaretçinin gördüğü sayfa var. Kalite, reklam ve sunucu kararların bu sayfayı değiştirir.</T></View></Row></Card>
        ) : null}
        <SitePreview x={x} cpi={s.macro.cpi} news={s.news} />
        <Card>
          <Row style={{ gap: 12 }}>
            <Art name={`varlik-site_${x.kind}`} size={88} fallback="web" />
            <View style={{ flex: 1 }}><T v="small">Aylık etkin kullanıcı</T><T v="big">{compact(x.users)}</T><T v="small">{SITES[x.kind].name} · değeri {tl(siteValue(s, x))}</T></View>
          </Row>
          {x.hist.length > 2 ? <LineChart data={x.hist} height={90} color={tone(x.hist[x.hist.length - 1] - x.hist[0])} label="Kullanıcı sayısı" /> : null}
          <Row style={{ gap: 8 }}>
            <Row style={{ gap: 2 }}>{MEDALS.map((n, i) => <Sym key={n} name={i < medal ? 'medal' : 'medal-outline'} size={24} color={i < medal ? ['#8795A1', '#D0920A', '#3B9BD6', '#8E5BD0'][i] : C.line} />)}</Row>
            <T v="small" style={{ flex: 1 }}>{medal < MEDALS.length ? `${MEDAL_NAMES[medal]} için ${MEDAL_AT[medal]} kullanıcı` : 'Bütün plaketler senin'}</T>
          </Row>
          <Row style={{ gap: 6 }}><Sym name={tip.bad ? 'alert-circle' : 'lightbulb-on-outline'} size={18} color={tip.bad ? C.down : C.petrol} /><T v="label" c={tip.bad ? C.down : C.ink} style={{ flex: 1 }}>{tip.text}</T></Row>
          {bigger === null ? null : <Btn icon="server-plus" label={`${SERVERS[bigger].name} · ayda ${tl(serverRent({ ...x, server: bigger }, s.macro.cpi))}`} onPress={() => void act((g) => tuneSite(g, x.id, { server: bigger }))} />}
          <Row style={{ gap: 12, alignItems: 'flex-start' }}>
            <Meter label="Memnuniyet" value={siteHappy(x)} color={siteHappy(x) < 40 ? C.down : C.up} />
            <Meter label="Sunucu doluluğu" value={Math.min(100, load)} color={load > 90 ? C.down : C.petrol} />
          </Row>
        </Card>
        <Chips items={TABS} value={tab} onChange={setTab} />
        {tab === 'dunya' ? <WorldTab x={x} /> : tab === 'anlasma' ? <DealsTab x={x} /> : (<>
        <Section title="Aylık tablo">
          <Card style={{ gap: 6 }}>
            {lines.map(([k, v]) => <Row key={k} style={{ justifyContent: 'space-between' }}><T>{k}</T><T v="num">{tl(v)}</T></Row>)}
            <Row style={{ justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8 }}><T v="label">Kâr</T><T v="num" c={tone(m.profit)} style={{ fontSize: 22 }}>{signedTl(m.profit)}</T></Row>
          </Card>
        </Section>
        <Section title="Kararların">
          <Card>
            <Stepper label="Sunucu" hint={`${srv.name}, ${compact(srv.cap)} kullanıcı taşır`} value={tl(m.server)} {...step('server', SERVERS.length - 1)} />
            <Stepper label="Ekip" hint="İçerik, yazılım ve denetim" value={CREW[x.crew]} {...step('crew', CREW.length - 1)} />
            <Stepper label="Tanıtım" hint={m.promo > 0 ? `Ayda ${tl(m.promo)}` : 'Kulaktan kulağa büyür'} value={PROMO[x.promo]} {...step('promo', 3)} />
            <T v="label">Reklam yoğunluğu</T>
            <Chips items={ADS.map((label, i) => ({ id: String(i), label }))} value={String(x.ads)} onChange={(v) => void act((g) => tuneSite(g, x.id, { ads: Number(v) }))} />
            <T v="small">Çok reklam bugün kazandırır, kullanıcıyı kaçırır.</T>
          </Card>
        </Section>
        <Section title="Dünya reklamı">
          <Card>
            <T>{adWait(s) > 0 ? `Yılda bir kez verilir; ${adWait(s)} gün sonra yeniden hazır.` : 'Yılda bir kez bütün dünyaya reklam ver, büyük bir kitle bir günde gelsin.'}</T>
            <Btn icon="bullhorn" kind={adWait(s) > 0 ? 'plain' : 'main'} label={adWait(s) > 0 ? 'Son reklama bak' : 'Dünyaya reklam ver'} onPress={() => router.push('/reklam?hedef=site')} />
          </Card>
        </Section>
        <Section title="Yeni özellik">
          <Card>
            <T>Bugünkü hâliyle site yaklaşık {compact(siteCeiling(x))} kullanıcıda durur. Tutan bir özellik bu sınırı %45 yükseltir; tutma olasılığı {pct(FEATURE_ODDS, 0)}.</T>
            <Btn label={x.potential >= 1 ? 'Herkese ulaştın' : `Özellik geliştir · ${tl(cost)}`} icon="rocket-launch" disabled={x.potential >= 1 || s.cash < cost} onPress={() => act((g) => addFeature(g, x.id))} />
          </Card>
        </Section>
        <Section title="Vitrin rengi"><Card><LookPicker value={x.look ?? 0} colors={LOOKS} onChange={(i) => void act((g) => setLook(g, x.id, i))} /></Card></Section>
        <ConfirmBtn label={`Siteyi ${tl(siteValue(s, x) * 0.93)} bedelle sat`} confirm="Site kullanıcılarıyla birlikte devredilecek. Geri alınamaz." onPress={() => { if (act((g) => sellSite(g, x.id))) router.replace('/siteler'); }} />
        </>)}
      </Screen>
    </View>
  );
}
