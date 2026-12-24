import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { compact, pct, signedTl, tl } from '@/game/format';
import { addFeature, ADS, CREW, FEATURE_ODDS, featureCost, sellSite, SERVERS, siteAdvice, siteCeiling, siteHappy, siteMonth, SITES, siteValue, tuneSite } from '@/game/sites';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { LineChart } from '@/ui/Chart';
import { Btn, Card, ConfirmBtn, Meter, Row, Screen, Section, Stepper, Sym, T } from '@/ui/kit';
import { Chips } from '@/ui/News';
import { TopBar } from '@/ui/TopBar';
import { C, tone } from '@/ui/theme';

const PROMO = ['Yok', 'Az', 'Orta', 'Yoğun'];

export default function SiteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useGameState();
  const act = useGame((g) => g.act);
  const x = s.sites.find((y) => y.id === id);
  if (!x) return <Redirect href="/siteler" />;
  const m = siteMonth(s, x);
  const tip = siteAdvice(x);
  const srv = SERVERS[x.server];
  const load = (x.users / srv.cap) * 100;
  const cost = featureCost(s, x);
  const step = (key: 'crew' | 'promo' | 'server', top: number) => ({
    canDown: x[key] > 0, canUp: x[key] < top, onStep: (d: -1 | 1) => void act((g) => tuneSite(g, x.id, { [key]: x[key] + d })),
  });
  const lines: [string, number][] = [['Reklam ve komisyon geliri', m.revenue], ['Sunucu kirası', -m.server], ['Ekip', -m.crew], ['Tanıtım', -m.promo]];
  return (
    <View style={{ flex: 1 }}>
      <TopBar back={x.name} />
      <Screen>
        <Card>
          <Row style={{ gap: 12 }}>
            <Art name={`varlik-site_${x.kind}`} size={88} fallback="web" />
            <View style={{ flex: 1 }}><T v="small">Aylık etkin kullanıcı</T><T v="big">{compact(x.users)}</T><T v="small">{SITES[x.kind].name} · değeri {tl(siteValue(s, x))}</T></View>
          </Row>
          {x.hist.length > 2 ? <LineChart data={x.hist} height={90} color={tone(x.hist[x.hist.length - 1] - x.hist[0])} label="Kullanıcı sayısı" /> : null}
          <Row style={{ gap: 6 }}><Sym name={tip.bad ? 'alert-circle' : 'lightbulb-on-outline'} size={18} color={tip.bad ? C.down : C.petrol} /><T v="label" c={tip.bad ? C.down : C.ink} style={{ flex: 1 }}>{tip.text}</T></Row>
          <Row style={{ gap: 12, alignItems: 'flex-start' }}>
            <Meter label="Memnuniyet" value={siteHappy(x)} color={siteHappy(x) < 40 ? C.down : C.up} />
            <Meter label="Sunucu doluluğu" value={Math.min(100, load)} color={load > 90 ? C.down : C.petrol} />
          </Row>
        </Card>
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
        <Section title="Yeni özellik">
          <Card>
            <T>Bugünkü hâliyle site yaklaşık {compact(siteCeiling(x))} kullanıcıda durur. Tutan bir özellik bu sınırı %45 yükseltir; tutma olasılığı {pct(FEATURE_ODDS, 0)}.</T>
            <Btn label={x.potential >= 1 ? 'Herkese ulaştın' : `Özellik geliştir · ${tl(cost)}`} icon="rocket-launch" disabled={x.potential >= 1 || s.cash < cost} onPress={() => act((g) => addFeature(g, x.id))} />
          </Card>
        </Section>
        <ConfirmBtn label={`Siteyi ${tl(siteValue(s, x) * 0.93)} bedelle sat`} confirm="Site kullanıcılarıyla birlikte devredilecek. Geri alınamaz." onPress={() => { if (act((g) => sellSite(g, x.id))) router.replace('/siteler'); }} />
      </Screen>
    </View>
  );
}
