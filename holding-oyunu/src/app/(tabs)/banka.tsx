import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { borrow, deposit, DISTRESS_LIMIT, repay, withdraw } from '@/game/engine';
import { num, pct, signedTl, tl } from '@/game/format';
import { BANK_IDS, BANKS, promoBank, scoreText } from '@/game/banks';
import { financeValue } from '@/game/finance';
import { sitesValue } from '@/game/sites';
import { groupValue } from '@/game/group';
import { luxuryValue } from '@/game/people';
import { nationsValue } from '@/game/nations';
import { debtOf, depositRate, firmsValue, tradesValue, livingCost, loanRate, netWorth, termsValue } from '@/game/wealth';
import { bankLock, bankRoom, breakTerm, closeCredit, CREDIT_MONTHS, creditRate, EARLY_FEE, instalment, openTerm, takeCredit, TERM_DAYS, setHomeBank, termRate } from '@/game/bank';
import type { BankId, Regime } from '@/game/types';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { AmountPicker, Btn, Card, Row, Section, Sym, T } from '@/ui/kit';
import { Chips } from '@/ui/News';
import { C } from '@/ui/theme';
import { GuideScreen } from '@/ui/Tutorial';

const RATE_NOTE: Record<Regime, string> = {
  genisleme: 'Ekonomi canlı; banka uzun vadeye daha çok faiz veriyor.',
  normal: 'Piyasa sakin; vadeler arasında büyük fark yok.',
  durgunluk: 'Banka faizin ineceğini bekliyor, uzun vadeye az veriyor.',
  kriz: 'Banka nakit arıyor: kısa vadeli hesap iyi kazandırır, kredi ise çok pahalı.',
};

export default function Bank() {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const [pick, setPick] = useState<BankId>(s.bank);
  const free = bankRoom(s, s.bank);
  return (
    <GuideScreen>
      {s.cash < 0 ? (
        <Card style={{ backgroundColor: C.down }}>
          <T v="label" c="#fff">Kasa ekside. {DISTRESS_LIMIT - s.distressDays} gün içinde kapatılmazsa haciz gelir: önce yatırımlar, sonra en zayıf şirket satılır.</T>
        </Card>
      ) : null}
      <Card>
        <Row style={{ justifyContent: 'space-between' }}><T v="small">Merkez Bankası faizi</T><T v="small">Enflasyon {pct(s.macro.inflation)}</T></Row>
        <T v="big">{pct(s.macro.rate)}</T>
        <T>{RATE_NOTE[s.macro.regime]}</T>
      </Card>
      <Section title="Bankalar" aside={`Kredi notun ${s.score} · ${scoreText(s.score)}`}>
        <Card style={{ padding: 0, gap: 0 }}>
          {BANK_IDS.map((id, i) => <BankRow key={id} id={id} first={i === 0} on={pick === id} onPick={() => setPick(id)} />)}
        </Card>
        <T v="small">Seçtiğin bankanın oranları aşağıdaki taksitli kredi ve vadeli hesapta kullanılır. Not, düzenli ödedikçe yükselir; kasa eksiye düşerse hızla iner.</T>
      </Section>
      <CreditSection bank={pick} />
      <TermSection bank={pick} />
      <Section title={`Esnek kredi: ${BANKS[s.bank].name}`} aside={`Yıllık ${pct(loanRate(s))}`}>
        <Card>
          <Row style={{ gap: 12 }}><Art name="kasa" size={92} fallback="safe" /><T style={{ flex: 1 }}>{s.loan > 0 ? `Bu ay yaklaşık ${tl((s.loan * loanRate(s)) / 12)} faiz ödeyeceksin.` : 'Borcun yok. Kredi, kârı faizinden yüksek bir yatırım varsa işe yarar.'}</T></Row>
          <Pair left={['Borcun', tl(s.loan)]} right={['Kullanılabilir', tl(free)]} />
          <T v="small">Günlük faiz {tl((s.loan * loanRate(s)) / 360)}. Limitin, şirketlerinin ve yatırımlarının değerine göre değişir; krizde daralır.</T>
          <AmountPicker
            max={s.loan > 0 ? Math.max(free, s.loan) : free}
            actions={[
              { label: 'Kredi çek', onPress: (x) => act((g) => borrow(g, Math.min(x, free))) },
              { label: 'Borç öde', kind: 'plain', onPress: (x) => act((g) => repay(g, x)) },
            ]}
          />
        </Card>
      </Section>
      <Section title="Günlük faiz hesabı" aside={`Yıllık ${pct(depositRate(s))}`}>
        <Card>
          <Pair left={['Hesapta', tl(s.deposit)]} right={['Aylık getiri', tl((s.deposit * depositRate(s)) / 12)]} />
          <T v="small">Enflasyon {pct(s.macro.inflation)}. Kasada boş duran para her gün değer kaybeder.</T>
          <AmountPicker
            max={Math.max(s.cash, s.deposit)}
            actions={[
              { label: 'Yatır', onPress: (x) => act((g) => deposit(g, x)) },
              { label: 'Çek', kind: 'plain', onPress: (x) => act((g) => withdraw(g, x)) },
            ]}
          />
        </Card>
      </Section>
      <T v="small">Patronun ev ve geçim gideri ayda {tl(livingCost(s))}; her ay sonunda kasadan çıkar.</T>
      <Section title="Bilanço">
        <Card style={{ gap: 6 }}>
          {([['Kasa', s.cash], ['Mevduat', s.deposit + termsValue(s)], ['Yatırımlar', tradesValue(s)], ['Şirketler', firmsValue(s)], ['Grup şirketleri', groupValue(s)], ['İnternet siteleri', sitesValue(s)], ['Finans şirketi', financeValue(s)], ['Devlet kredileri', nationsValue(s)], ['Prestij varlıkları', luxuryValue(s)], ['Kredi borcu', -debtOf(s)]] as const).map(([k, v]) => (
            <Row key={k} style={{ justifyContent: 'space-between' }}><T>{k}</T><T v="num">{tl(v)}</T></Row>
          ))}
          <Row style={{ justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8 }}>
            <T v="label">Net servet</T><T v="num" style={{ fontSize: 22 }}>{tl(netWorth(s))}</T>
          </Row>
          {s.ledger.length > 12 ? <T v="small">Bir yıl önceye göre {signedTl(netWorth(s) - s.ledger[s.ledger.length - 13].netWorth)}. Dolar kuru ₺{num(s.macro.fx, 2)}.</T> : null}
        </Card>
      </Section>
    </GuideScreen>
  );
}

function BankRow({ id, first, on, onPick }: { id: BankId; first: boolean; on: boolean; onPick: () => void }) {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const B = BANKS[id];
  const lock = bankLock(s, id);
  return (
    <View style={{ borderTopWidth: first ? 0 : 1, borderTopColor: C.line, backgroundColor: on ? C.soft : undefined }}>
      <Pressable accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={onPick} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 64, paddingHorizontal: 14, paddingVertical: 8 }}>
        <Sym name={on ? 'radiobox-marked' : 'radiobox-blank'} size={22} color={C.petrol} />
        <View style={{ flex: 1 }}>
          <T v="label">{B.name}{s.bank === id ? ' · ana bankan' : ''}</T>
          <T v="small" c={lock ? C.down : undefined}>{lock ?? (promoBank(s) === id ? `Bu ay kampanyada. ${B.note}` : B.note)}</T>
        </View>
        <View style={{ alignItems: 'flex-end' }}><T v="small">kredi {pct(creditRate(s, 12, id))}</T><T v="small">vadeli {pct(termRate(s, 90, id))}</T></View>
      </Pressable>
      {on && s.bank !== id && !lock ? (
        <View style={{ paddingHorizontal: 14, paddingBottom: 12 }}>
          <Btn small kind="plain" label="Ana bankam yap" onPress={() => act((g) => setHomeBank(g, id))} />
        </View>
      ) : null}
    </View>
  );
}

/** Faizi baştan sabitlenen, aylık taksitli kredi */
function CreditSection({ bank }: { bank: BankId }) {
  const s = useGameState();
  const free = bankRoom(s, bank);
  const act = useGame((x) => x.act);
  const [months, setMonths] = useState('12');
  const m = Number(months);
  const rate = creditRate(s, m, bank);
  return (
    <Section title={`Taksitli kredi: ${BANKS[bank].name}`} aside={`Yıllık ${pct(rate)}`}>
      <Card>
        <T>Faiz bugünkü orandan sabitlenir. Faizler yükselecekse seni korur; düşerse erken kapatabilirsin.</T>
        <Chips items={CREDIT_MONTHS.map((x) => ({ id: String(x), label: `${x} ay` }))} value={months} onChange={setMonths} />
        <T v="small">Her ₺100 bin için ayda {tl(instalment(100_000, rate, m))} taksit.</T>
        <T v="small">{bankLock(s, bank) ?? `Bu banka en çok ${tl(free)} verir.`}</T>
        <AmountPicker max={free} actions={[{ label: 'Taksitli çek', onPress: (x) => act((g) => takeCredit(g, Math.min(x, free), m, bank)) }]} />
        {s.credits.map((c, i) => (
          <Row key={i} style={{ gap: 10, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 10 }}>
            <View style={{ flex: 1 }}><T v="label">{BANKS[c.bank ?? 'kule'].name}: kalan {tl(c.left)}</T><T v="small">Ayda {tl(c.pay)}, {c.months} taksit, {pct(c.rate)}</T></View>
            <Btn small kind="plain" label="Kapat" disabled={s.cash < c.left * (1 + EARLY_FEE)} onPress={() => act((g) => closeCredit(g, i))} />
          </Row>
        ))}
      </Card>
    </Section>
  );
}

/** Vade sonuna kadar bağlanan para */
function TermSection({ bank }: { bank: BankId }) {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const [days, setDays] = useState('90');
  const d = Number(days);
  return (
    <Section title={`Vadeli hesap: ${BANKS[bank].name}`} aside={`Yıllık ${pct(termRate(s, d, bank))}`}>
      <Card>
        <T>Oran bugünden kilitlenir. Vadesinden önce bozarsan faizin yanar.</T>
        <Chips items={TERM_DAYS.map((x) => ({ id: String(x), label: `${x / 30} ay · ${pct(termRate(s, x, bank), 0)}` }))} value={days} onChange={setDays} />
        <AmountPicker max={s.cash} actions={[{ label: 'Vadeye bağla', onPress: (x) => act((g) => openTerm(g, x, d, bank)) }]} />
        {s.terms.map((t, i) => (
          <Row key={i} style={{ gap: 10, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 10 }}>
            <View style={{ flex: 1 }}><T v="label">{BANKS[t.bank ?? 'kule'].name}: {tl(t.amount)} · {pct(t.rate)}</T><T v="small">{t.until - s.day} gün kaldı, {tl((t.amount * t.rate * t.days) / 360)} faiz gelecek</T></View>
            <Btn small kind="plain" label="Boz" onPress={() => act((g) => breakTerm(g, i))} />
          </Row>
        ))}
      </Card>
    </Section>
  );
}

const Pair = ({ left, right }: { left: [string, string]; right: [string, string] }) => (
  <Row style={{ justifyContent: 'space-between' }}>
    <View><T v="small">{left[0]}</T><T v="num" style={{ fontSize: 24, lineHeight: 28 }}>{left[1]}</T></View>
    <View style={{ alignItems: 'flex-end' }}><T v="small">{right[0]}</T><T v="num" style={{ fontSize: 24, lineHeight: 28 }}>{right[1]}</T></View>
  </Row>
);
