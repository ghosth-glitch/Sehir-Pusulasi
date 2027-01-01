import { Redirect, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { fireStaff, hireStaff, interview, tuneFirm, TUNING_RANGE } from '@/game/engine';
import { monthlyWage, workersNeeded } from '@/game/firm';
import { num, tl } from '@/game/format';
import { candidates, firePay, hireFee, hirePace, interviewFee, isKnown, quitRate, ROLE_IDS, ROLES, staffCost, staffEffect, staffPay, trainCost, TRAITS } from '@/game/staff';
import type { Firm, StaffRole } from '@/game/types';
import { useGame, useGameState } from '@/store';
import { Btn, Card, ConfirmBtn, Meter, Row, Screen, Section, Stepper, Sym, T } from '@/ui/kit';
import { TopBar } from '@/ui/TopBar';
import { C } from '@/ui/theme';

export default function TeamScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useGameState();
  const act = useGame((x) => x.act);
  const f = s.firms.find((x) => x.id === id);
  if (!f) return <Redirect href="/" />;
  const { cpi } = s.macro;
  const rookies = Math.round(f.rookies);
  const target = Math.max(1, Math.round(workersNeeded(f) * f.staffing));
  const quits = f.workers * quitRate(f);
  const step = (dir: -1 | 1) => void act((g) => tuneFirm(g, f.id, { wage: f.wage + dir * 0.05 }));
  return (
    <View style={{ flex: 1 }}>
      <TopBar back={`${f.name} ekibi`} />
      <Screen>
        <Section title="Kadro" aside={`${num(f.workers)} / ${num(target)} kişi`}>
          <Card>
            <T>{f.workers < target ? `${num(target - f.workers)} kişi aranıyor. Bu maaşla günde yaklaşık ${num(Math.max(0.25, hirePace(s, f)), 1)} kişi bulunur.` : 'Kadro tamam; ayrılanın yerine kendiliğinden yenisi aranır.'}</T>
            <Row style={{ gap: 12, alignItems: 'flex-start' }}>
              <Meter label="Moral" value={f.morale} color={f.morale < 40 ? C.down : C.up} />
              <Meter label="Ustalık" value={100 - (45 * Math.min(f.rookies, f.workers)) / Math.max(1, f.workers)} color={C.petrol} note={rookies > 0 ? `${num(rookies)} acemi eğitimde` : 'Herkes işini biliyor'} />
            </Row>
            <Stepper label="Maaş" hint={`${tl(monthlyWage(f, cpi))} / kişi, piyasaya göre`} value={`%${Math.round(f.wage * 100)}`} canDown={f.wage > TUNING_RANGE.wage[0] + 0.001} canUp={f.wage < TUNING_RANGE.wage[1] - 0.001} onStep={step} />
            <T v="small">Ayda yaklaşık {quits < 1 ? 'bir kişiden az' : `${num(quits)} kişi`} ayrılıyor. Yeni çalışanın ilan ve eğitim masrafı {tl(trainCost(f, cpi))}; acemi işi birkaç haftada öğrenir.</T>
          </Card>
        </Section>
        <Section title="Kilit ekip" aside={f.team.length ? `Ayda ${tl(staffCost(f, cpi))}` : undefined}>
          <T>Dört koltuk var. Özgeçmişler biraz abartılıdır; görüşme, adayın gerçek becerisini ve huyunu gösterir.</T>
          {ROLE_IDS.map((r) => <Seat key={r} role={r} f={f} />)}
        </Section>
        <T v="small">Adaylar her ay yenilenir. Kişilerin tamamı hayalîdir.</T>
      </Screen>
    </View>
  );
}

const Stars = ({ n, sure }: { n: number; sure: boolean }) => (
  <View accessible accessibilityLabel={`Beceri ${n} / 5${sure ? '' : ', özgeçmişe göre'}`} style={{ flexDirection: 'row' }}>
    {[1, 2, 3, 4, 5].map((i) => <Sym key={i} name={i <= n ? 'star' : 'star-outline'} size={16} color={i > n ? C.line : sure ? C.signEdge : C.muted} />)}
  </View>
);

function Seat({ role, f }: { role: StaffRole; f: Firm }) {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const { cpi } = s.macro;
  const R = ROLES[role];
  const x = f.team.find((e) => e.role === role);
  const known = !!x && isKnown(s, x);
  return (
    <Card>
      <Row style={{ gap: 10 }}>
        <Sym name={R.icon} size={28} color={C.petrol} />
        <View style={{ flex: 1 }}>
          <T v="label">{R.name}</T>
          <T v="small">{x ? (known ? R.effect(staffEffect(f, role)) : 'Kendini ilk ayında gösterecek') : `Koltuk boş. Yıldız başına ${R.effect(R.rate)}`}</T>
        </View>
      </Row>
      {x ? (
        <>
          <Row style={{ justifyContent: 'space-between', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <T v="label">{x.name}</T>
              <T v="small">{known ? `${TRAITS[x.trait].name}. ${TRAITS[x.trait].note}` : `${x.years} yıl deneyim`}</T>
            </View>
            <View style={{ alignItems: 'flex-end' }}><Stars n={known ? x.skill : x.cv} sure={known} /><T v="small">Ayda {tl(staffPay(f, x, cpi))}</T></View>
          </Row>
          <Meter label="Bağlılık" value={x.loyalty} color={x.loyalty < 35 ? C.down : C.up} note={x.loyalty < 35 ? 'Gözü dışarıda. Morali ve maaşları yükselt.' : undefined} />
          <ConfirmBtn label="İşten çıkar" confirm={`${tl(firePay(s, f, x))} tazminat ödenecek.`} onPress={() => act((g) => fireStaff(g, f.id, x.id))} />
        </>
      ) : candidates(s, f, role).map((c) => {
        const met = f.met.includes(c.id);
        return (
          <View key={c.id} style={{ gap: 8, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 10 }}>
            <Row style={{ justifyContent: 'space-between', gap: 8 }}>
              <View style={{ flex: 1 }}>
                <T v="label">{c.name}, {c.age}</T>
                <T v="small">{c.years ? `${c.years} yıl deneyim` : 'İlk işi'}</T>
              </View>
              <View style={{ alignItems: 'flex-end' }}><Stars n={met ? c.skill : c.cv} sure={met} /><T v="small">Ayda {tl(staffPay(f, c, cpi))}</T></View>
            </Row>
            {met ? <T v="small" c={C.ink}>{TRAITS[c.trait].name}. {TRAITS[c.trait].note}{c.skill < c.cv ? ' Özgeçmişi şişirmiş.' : c.skill > c.cv ? ' Kendini az anlatmış.' : ''}</T> : null}
            <Row style={{ gap: 8 }}>
              {met ? null : <Btn small kind="plain" style={{ flex: 1 }} label={`Görüş · ${tl(interviewFee(f, cpi))}`} disabled={s.cash < interviewFee(f, cpi)} onPress={() => act((g) => interview(g, f.id, c.id))} />}
              <Btn small style={{ flex: 1 }} label={`İşe al · ${tl(hireFee(f, c, cpi))}`} disabled={s.cash < hireFee(f, c, cpi)} onPress={() => act((g) => hireStaff(g, f.id, c.id))} />
            </Row>
          </View>
        );
      })}
    </Card>
  );
}
