import { View } from 'react-native';

import { borrow, deposit, DISTRESS_LIMIT, repay, withdraw } from '@/game/engine';
import { num, pct, signedTl, tl } from '@/game/format';
import { luxuryValue } from '@/game/people';
import { creditLimit, depositRate, firmsValue, investmentsValue, loanRate, netWorth } from '@/game/wealth';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { AmountPicker, Card, Row, Section, T } from '@/ui/kit';
import { C } from '@/ui/theme';
import { GuideScreen } from '@/ui/Tutorial';

export default function Bank() {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const limit = creditLimit(s);
  const free = Math.max(0, limit - s.loan);
  return (
    <GuideScreen>
      {s.cash < 0 ? (
        <Card style={{ backgroundColor: C.down }}>
          <T v="label" c="#fff">Kasa ekside. {DISTRESS_LIMIT - s.distressDays} gün içinde kapatılmazsa haciz gelir: önce yatırımlar, sonra en zayıf şirket satılır.</T>
        </Card>
      ) : null}
      <Section title="Kredi" aside={`Yıllık ${pct(loanRate(s))}`}>
        <Card>
          <Row style={{ gap: 12 }}><Art name="kasa" size={92} fallback="safe" /><T style={{ flex: 1 }}>{s.loan > 0 ? `Bu ay yaklaşık ${tl((s.loan * loanRate(s)) / 12)} faiz ödeyeceksin.` : 'Borcun yok. Kredi, kârı faizinden yüksek bir yatırım varsa işe yarar.'}</T></Row>
          <Pair left={['Borcun', tl(s.loan)]} right={['Kullanılabilir', tl(free)]} />
          <T v="small">Günlük faiz {tl((s.loan * loanRate(s)) / 360)}. Limit, şirketlerinin ve yatırımlarının değerine göre değişir; krizde daralır.</T>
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
      <Section title="Bilanço">
        <Card style={{ gap: 6 }}>
          {([['Kasa', s.cash], ['Mevduat', s.deposit], ['Yatırımlar', investmentsValue(s)], ['Şirketler', firmsValue(s)], ['Prestij varlıkları', luxuryValue(s)], ['Kredi borcu', -s.loan]] as const).map(([k, v]) => (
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

const Pair = ({ left, right }: { left: [string, string]; right: [string, string] }) => (
  <Row style={{ justifyContent: 'space-between' }}>
    <View><T v="small">{left[0]}</T><T v="num" style={{ fontSize: 24, lineHeight: 28 }}>{left[1]}</T></View>
    <View style={{ alignItems: 'flex-end' }}><T v="small">{right[0]}</T><T v="num" style={{ fontSize: 24, lineHeight: 28 }}>{right[1]}</T></View>
  </Row>
);
