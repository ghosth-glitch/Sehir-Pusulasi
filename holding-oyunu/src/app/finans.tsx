import { useState } from 'react';
import { TextInput, View } from 'react-native';

import {
  addCapital, callCost, callLate, closeFinance, customerRate, defaultRate, enforce, FINANCE_UNLOCK_USD, financeNote, financeValue, freeCapital, LEVERAGES, loanSize, minCapital,
  openFinance, people, POLICIES, RATE_ADD, restructure, takeCapital, tuneFinance,
} from '@/game/finance';
import { num, pct, signedTl, tl, usd } from '@/game/format';
import type { FinanceCo, FinancePolicy } from '@/game/types';
import { netWorthUsd } from '@/game/wealth';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { ProfitBars } from '@/ui/Chart';
import { AmountPicker, Btn, Card, ConfirmBtn, Meter, Row, Screen, Section, Stepper, Sym, T, Toggle } from '@/ui/kit';
import { Chips } from '@/ui/News';
import { TopBar } from '@/ui/TopBar';
import { C, F, tone } from '@/ui/theme';

const POLICY = (Object.keys(POLICIES) as FinancePolicy[]).map((id) => ({ id, label: POLICIES[id].name }));

export default function FinanceScreen() {
  const s = useGameState();
  return (
    <View style={{ flex: 1 }}>
      <TopBar back={s.finance?.name ?? 'Finans şirketin'} />
      <Screen>{s.finance ? <Running c={s.finance} /> : <Founding />}</Screen>
    </View>
  );
}

function Founding() {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const [name, setName] = useState('');
  const worth = netWorthUsd(s);
  const open = worth >= FINANCE_UNLOCK_USD;
  return (
    <Card>
      <Row style={{ gap: 12 }}><Art name="kasa" size={110} fallback="safe" /><T style={{ flex: 1 }}>Bu kez krediyi sen verirsin. Zamanında ödeyen kazandırır, ödemeyen kaybettirir; geciken için ne yapılacağına sen karar verirsin.</T></Row>
      <Row><Meter label={`Lisans için net servet: ${usd(worth)} / ${usd(FINANCE_UNLOCK_USD)}`} value={Math.min(100, (worth / FINANCE_UNLOCK_USD) * 100)} color={C.petrol} /></Row>
      {open ? (
        <>
          <TextInput accessibilityLabel="Finans şirketinin adı" value={name} onChangeText={setName} maxLength={24} placeholder={`${s.holdingName} Finans`} placeholderTextColor={C.muted} style={{ height: 48, borderRadius: 8, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.soft, paddingHorizontal: 12, fontFamily: F.medium, fontSize: 16, color: C.ink }} />
          <T v="small">En az {tl(minCapital(s))} kuruluş sermayesi gerekir.</T>
          <AmountPicker max={s.cash} actions={[{ label: 'Sermayeyi koy ve aç', onPress: (x) => act((g) => openFinance(g, name, x)) }]} />
        </>
      ) : null}
    </Card>
  );
}

function Running({ c }: { c: FinanceCo }) {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const note = financeNote(s, c);
  const total = c.book + c.late + c.legal;
  const count = (x: number) => num(people(s, x));
  const waited = s.day - c.called >= 30;
  const status: [string, number, string][] = [['Zamanında ödüyor', c.book, C.up], ['Gecikti', c.late, C.signEdge], ['İcrada', c.legal, C.down]];
  return (
    <>
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <View><T v="small">Kredi kullanan</T><T v="big">{count(total)} kişi</T></View>
          <View style={{ alignItems: 'flex-end' }}><T v="small">Özkaynak</T><T v="big">{tl(financeValue(s))}</T></View>
        </Row>
        {total > 0 ? <Row style={{ height: 12, borderRadius: 6, overflow: 'hidden', gap: 2 }}>{status.filter(([, v]) => v > 0).map(([k, v, color]) => <View key={k} style={{ flex: v, height: 12, backgroundColor: color }} />)}</Row> : <T>İlk krediler ay sonunda dağıtılır.</T>}
        {status.map(([k, v, color]) => (
          <Row key={k} style={{ gap: 8 }}><View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} /><T style={{ flex: 1 }}>{k}</T><T v="small">{count(v)} kişi</T><T v="num">{tl(v)}</T></Row>
        ))}
        <Row style={{ gap: 6 }}><Sym name={note.bad ? 'alert-circle' : 'check-circle'} size={18} color={note.bad ? C.down : C.up} /><T v="label" c={note.bad ? C.down : C.ink} style={{ flex: 1 }}>{note.text}</T></Row>
      </Card>

      <Section title="Geciken krediler" aside={`${count(c.late)} kişi`}>
        <Card>
          <Action title="Ara ve hatırlat" body={waited ? `Üçte bire yakını öder. Masrafı ${tl(callCost(c))}.` : `Bu ay arandı. ${30 - (s.day - c.called)} gün sonra yine arayabilirsin.`} label="Ara" disabled={c.late < 1 || !waited} onPress={() => act(callLate)} />
          <Action title="Yeniden taksitlendir" body="Çoğu ödemeye döner, borcun beşte biri silinir. Güven artar." label="Yapılandır" disabled={c.late < 1} onPress={() => act(restructure)} />
          <Action title="İcra başlat" body={`Masrafı ${tl(c.late * 0.04)}. Paranın yaklaşık yarısı aylar içinde gelir, güven azalır.`} label="İcraya ver" disabled={c.late < 1} onPress={() => act(enforce)} />
          <Toggle label="Eski dosyalar kendiliğinden icraya gitsin" hint="Uğraşmak istemezsen" value={c.auto} onChange={(v) => void act((g) => tuneFinance(g, { auto: v }))} />
        </Card>
      </Section>

      <Section title="Kredi politikası">
        <Card>
          <Stepper label="Kredi faizi" hint={`Merkez Bankası faizi ${pct(s.macro.rate, 0)}`} value={pct(customerRate(s, c), 0)} canDown={c.rateAdd > RATE_ADD[0] + 0.001} canUp={c.rateAdd < RATE_ADD[1] - 0.001} onStep={(d) => void act((g) => tuneFinance(g, { rateAdd: c.rateAdd + d * 0.02 }))} />
          <T v="label">Kime kredi verilsin?</T>
          <Chips items={POLICY} value={c.policy} onChange={(p) => void act((g) => tuneFinance(g, { policy: p }))} />
          <T v="small">{POLICIES[c.policy].note} Bugünkü koşullarda her ay müşterilerin {pct(defaultRate(s, c))} kadarı ödemeyi aksatır.</T>
          <T v="label">Halktan mevduat topla</T>
          <Chips items={LEVERAGES.map((x) => ({ id: String(x), label: x ? `${x} kat` : 'Yok' }))} value={String(c.leverage)} onChange={(v) => void act((g) => tuneFinance(g, { leverage: Number(v) }))} />
          <T v="small">Şu an {tl(c.funds)} mevduat var. Çok mevduat kazancı da batığı da büyütür; krizde güven düşükse herkes parasını çeker.</T>
          <Row><Meter label="Güven" value={c.rep} color={c.rep < 40 ? C.down : C.petrol} /></Row>
        </Card>
      </Section>

      <Section title="Geçen ay">
        <Card style={{ gap: 6 }}>
          {c.last ? ([['Yeni verilen kredi', c.last.lent], ['Geri ödenen', c.last.paid], ['Faiz geliri', c.last.interest], ['Mevduata ödenen faiz', -c.last.fundCost], ['Personel ve şube', -c.last.cost], ['İcradan gelen', c.last.recovered], ['Batan kredi', -c.last.loss]] as const).map(([k, v]) => (
            <Row key={k} style={{ justifyContent: 'space-between' }}><T>{k}</T><T v="num">{tl(v)}</T></Row>
          )) : <T>İlk ay sonu bekleniyor.</T>}
          {c.hist.length ? <Row style={{ justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8 }}><T v="label">Vergi öncesi kâr</T><T v="num" c={tone(c.hist[c.hist.length - 1])}>{signedTl(c.hist[c.hist.length - 1])}</T></Row> : null}
          {c.hist.length > 1 ? <ProfitBars data={c.hist} height={60} label="Finans şirketinin aylık kârı" /> : null}
          <T v="small">Bugüne dek yaklaşık {count(c.served)} kişiye {tl(c.served)} kredi verildi, {tl(c.lost)} battı. Ortalama kredi {tl(loanSize(s))}.</T>
        </Card>
      </Section>

      <Section title="Sermaye" aside={`Şirket kasası ${tl(c.cash)}`}>
        <Card>
          <AmountPicker max={Math.max(s.cash, freeCapital(s))} actions={[{ label: 'Sermaye ekle', onPress: (x) => act((g) => addCapital(g, Math.min(x, g.cash))) }, { label: 'Holdinge aktar', kind: 'plain', onPress: (x) => act((g) => takeCapital(g, x)) }]} />
          <T v="small">Holdinge en çok {tl(freeCapital(s))} aktarılabilir.</T>
          <ConfirmBtn label="Şirketi devret" confirm={`Özkaynağın %90’ı, ${tl(financeValue(s) * 0.9)} kasana girecek.`} onPress={() => act(closeFinance)} />
        </Card>
      </Section>
    </>
  );
}

const Action = ({ title, body, label, disabled, onPress }: { title: string; body: string; label: string; disabled: boolean; onPress: () => void }) => (
  <Row style={{ gap: 10 }}><View style={{ flex: 1 }}><T v="label">{title}</T><T v="small">{body}</T></View><Btn small kind="plain" label={label} disabled={disabled} onPress={onPress} style={{ minWidth: 104 }} /></Row>
);
