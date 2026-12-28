import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { AUTO_CARE, crashOdds, CREWS, MAX_LEVEL, SHARES, TEMPO, WORK } from '@/game/fields';
import { pct, signedUsd, usd } from '@/game/format';
import { careCost, careField, fieldBooks, fieldName, growCost, growField, leaveField, NATION, RIGHT_SALE, rightName, RIGHTS, rightWorth, sellRight, tuneField, warOf } from '@/game/nations';
import type { RightRun } from '@/game/types';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { LineChart } from '@/ui/Chart';
import { Btn, Card, ConfirmBtn, Meter, Row, Screen, Section, Stepper, Sym, T } from '@/ui/kit';
import { TopBar } from '@/ui/TopBar';
import { C, F, tone } from '@/ui/theme';

/** Ülkeden alınan işletmeyi şirket gibi yönetme ekranı */
export default function Field() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useGameState();
  const act = useGame((g) => g.act);
  const [name, setName] = useState<string | null>(null);
  const n = s.nations;
  const r = n?.rights?.find((x) => x.id === Number(id));
  if (!n || !r?.run || r.run.left) return <Redirect href="/devlet" />;
  const { run } = r;
  const W = WORK[r.kind];
  const b = fieldBooks(s, r, run);
  const x = n.list[r.to];
  const worth = rightWorth(s, r);
  const grow = growCost(s, r);
  // Yatırımın getirisi bugünkü fiyatla hesaplanır
  const more = fieldBooks(s, r, { ...run, gain: run.gain + 1 }).profit - b.profit;
  const back = more > 0 ? grow / more / 12 : Infinity;
  const years = (r.until - s.day) / 360;
  const care = careCost(s, r);
  const can = (usdCost: number) => s.cash >= usdCost * s.macro.fx;
  const step = (key: 'tempo' | 'crew' | 'share') => ({ canDown: run[key] > 0, canUp: run[key] < 2, onStep: (d: -1 | 1) => void act((g) => tuneField(g, r.id, { [key]: (run[key] + d) as RightRun['tempo'] })) });
  const tip = warOf(n, r.to) ? { bad: true, text: 'Ülke savaşta, satışlar düştü. Savaş bitince toparlanır.' }
    : run.cond < 50 ? { bad: true, text: 'Donanım yıprandı: satış düşüyor, kaza riski iki katına çıktı. Bakım yap.' }
      : b.profit < 0 ? { bad: true, text: 'Zarar ediyorsun. Ekibi küçült ya da fiyatın toparlanmasını bekle.' }
        : run.share === 0 && x.stress > 60 ? { bad: true, text: 'Ülke gergin. Yöre halkına pay ayırırsan grev ve el koyma riski azalır.' }
          : run.level < MAX_LEVEL && back < years * 0.6 ? { bad: false, text: `İşler yolunda. ${W.grow}: bedelini yaklaşık ${Math.max(1, Math.round(back))} yılda çıkarır.` }
            : { bad: false, text: 'İşler yolunda.' };
  const lines: [string, number][] = [[W.sale, b.sales], ['Devletin payı', -b.state], ['Ekip', -b.crew], ['İşletme gideri', -b.run]];
  if (b.folk > 0) lines.push(['Yöre halkının payı', -b.folk]);
  return (
    <View style={{ flex: 1 }}>
      <TopBar back={fieldName(r)} />
      <Screen>
        <Card>
          <View style={{ alignItems: 'center' }}><Art name={W.art} size={230} fallback={RIGHTS[r.kind].icon} /></View>
          <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}><T v="small">Aylık kâr</T><T v="big" c={tone(b.profit)}>{signedUsd(b.profit)}</T></View>
            <View style={{ alignItems: 'flex-end' }}><T v="small">Değeri</T><T v="big">{usd(worth)}</T></View>
          </Row>
          <T v="small">{NATION[r.to].flag} {rightName(r.to, r.kind)}, {r.part > 0.995 ? 'tamamı' : `payın ${pct(r.part, r.part < 0.1 ? 1 : 0)}`}. {Math.ceil(years)} yıl kaldı, bugüne kadar {usd(r.got)} kazandırdı.</T>
          {run.hist.length > 2 ? <LineChart data={run.hist} height={90} color={tone(run.hist[run.hist.length - 1] - run.hist[0])} label="Aylık kâr" /> : null}
          <Row style={{ gap: 6 }}><Sym name={tip.bad ? 'alert-circle' : 'lightbulb-on-outline'} size={18} color={tip.bad ? C.down : C.petrol} /><T v="label" c={tip.bad ? C.down : C.ink} style={{ flex: 1 }}>{tip.text}</T></Row>
        </Card>

        <Section title="Aylık tablo">
          <Card style={{ gap: 6 }}>
            {lines.map(([k, v]) => <Row key={k} style={{ justifyContent: 'space-between' }}><T>{k}</T><T v="num">{usd(v)}</T></Row>)}
            <Row style={{ justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8 }}><T v="label">Kâr</T><T v="num" c={tone(b.profit)} style={{ fontSize: 22 }}>{signedUsd(b.profit)}</T></Row>
            <T v="small">{RIGHTS[r.kind].note}</T>
          </Card>
        </Section>

        <Section title="Kararların">
          <Card>
            <Stepper label="Çalışma temposu" hint="Hızlı çalışan donanım çabuk yıpranır" value={TEMPO[run.tempo].name} {...step('tempo')} />
            <Stepper label="Ekip" hint={`Kaza ihtimali ayda ${pct(crashOdds(run), 1)}`} value={CREWS[run.crew].name} {...step('crew')} />
            <Stepper label="Yöre halkına pay" hint="Güven kazandırır, el koyma riskini azaltır" value={SHARES[run.share].name} {...step('share')} />
          </Card>
        </Section>

        <Section title="Donanım">
          <Card>
            <Row><Meter label="Donanımın durumu" value={run.cond} color={run.cond < 50 ? C.down : C.up} /></Row>
            <Btn kind="plain" icon="wrench" label={run.cond > 98 ? 'Donanım yeni gibi' : `Bakım yap · ${usd(care)}`} disabled={run.cond > 98 || !can(care)} onPress={() => void act((g) => careField(g, r.id))} />
            <Btn small kind="plain" label={run.auto ? 'Otomatik bakım açık' : 'Otomatik bakım kapalı'} icon={run.auto ? 'check-circle' : 'circle-outline'} onPress={() => void act((g) => tuneField(g, r.id, { auto: !run.auto }))} />
            <T v="small">Açıkken donanım {AUTO_CARE} puanın altına inince ay sonunda bakım yapılır, %15 daha pahalıdır.</T>
          </Card>
        </Section>

        <Section title="Büyüt" aside={`${run.level} / ${MAX_LEVEL}`}>
          <Card>
            <T>{run.level >= MAX_LEVEL ? 'İşletme en büyük hâline ulaştı.' : more > 0 ? `Aylık kâra yaklaşık ${usd(more)} ekler. Bedelini ${back < 100 ? `yaklaşık ${Math.max(1, Math.round(back))} yılda` : 'çok uzun sürede'} çıkarır.` : 'Bu fiyatlarla yatırım kâr getirmez.'}</T>
            {run.level < MAX_LEVEL && back > years ? <T v="small" c={C.down}>Hakkın süresi bedelini çıkarmaya yetmeyebilir.</T> : null}
            <Btn icon="hammer-wrench" label={run.level >= MAX_LEVEL ? 'Tamamlandı' : `${W.grow} · ${usd(grow)}`} disabled={run.level >= MAX_LEVEL || !can(grow)} onPress={() => void act((g) => growField(g, r.id))} />
          </Card>
        </Section>

        <Section title="Adı">
          <Card>
            <TextInput accessibilityLabel="İşletmenin adı" value={name ?? run.name ?? ''} onChangeText={setName} placeholder={rightName(r.to, r.kind)} placeholderTextColor={C.muted} maxLength={28} style={{ minHeight: 48, borderWidth: 1, borderColor: C.line, borderRadius: 8, paddingHorizontal: 12, fontFamily: F.semi, fontSize: 17, color: C.ink, backgroundColor: C.soft }} />
            <Btn small kind="plain" label="Adı kaydet" disabled={name === null || name.trim() === (run.name ?? '')} onPress={() => { if (act((g) => tuneField(g, r.id, { name: name ?? '' }))) setName(null); }} />
          </Card>
        </Section>

        <Btn kind="plain" icon="account-tie" label="Yerel müdüre bırak" onPress={() => { if (act((g) => leaveField(g, r.id))) router.back(); }} />
        <ConfirmBtn label={`Hakkı sat · ${usd(worth * RIGHT_SALE)}`} confirm="Değerinin altında satılır, işletme elinden çıkar." onPress={() => { if (act((g) => sellRight(g, r.id))) router.back(); }} />
      </Screen>
    </View>
  );
}
