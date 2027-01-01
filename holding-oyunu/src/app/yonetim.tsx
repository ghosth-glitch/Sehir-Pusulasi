import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';

import { advice } from '@/game/advice';
import { isStale, maintainCost, renewCost } from '@/game/care';
import { SECTORS } from '@/game/data';
import { bonusCost, bonusesLeft, businesses, forAllFirms, giveBonus, maintainFirm, raiseRoof, relabel, renewProducts, ROOF_AT, roofCost } from '@/game/engine';
import { financeNote, financeValue, people } from '@/game/finance';
import { forecastMonth } from '@/game/firm';
import { fleetMonth } from '@/game/fleet';
import { compact, num, signedTl, tl } from '@/game/format';
import { CONTROL, groupValue, monthlyShare } from '@/game/group';
import { MAX_RUN } from '@/game/fields';
import { fieldName, mineCount, monthlyInterest, NATION, NATION_IDS, rankOf, rightIncome, RIGHTS, rightsMonthly, runningFields, tributeOf, warsOf, worldPower } from '@/game/nations';
import { siteAdvice, siteMonth } from '@/game/sites';
import { adWait } from '@/game/worldAd';
import { useGame, useGameState } from '@/store';
import { Btn, Card, Meter, Row, Screen, Section, Sym, T } from '@/ui/kit';
import { TopBar } from '@/ui/TopBar';
import { C, tone } from '@/ui/theme';

/** Bütün işler tek ekranda */
export default function Hub() {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const { cpi } = s.macro;
  const count = businesses(s);
  const firms = s.firms.map((f) => ({ f, tip: advice(s, f), profit: forecastMonth(s, f).profit + fleetMonth(s, f).profit }));
  const sites = s.sites.map((x) => ({ x, tip: siteAdvice(x), profit: siteMonth(s, x).profit }));
  const bank = s.finance?.hist[s.finance.hist.length - 1] ?? 0;
  const shares = s.group.reduce((n, x) => n + monthlyShare(s, x), 0);
  const fields = runningFields(s);
  const states = (monthlyInterest(s) + rightsMonthly(s) + NATION_IDS.reduce((n, id) => n + tributeOf(s, id), 0)) * s.macro.fx;
  const total = firms.reduce((n, x) => n + x.profit, 0) + sites.reduce((n, x) => n + x.profit, 0) + bank + shares + states;
  const sum = (list: typeof s.firms, fn: (f: (typeof s.firms)[number]) => number) => list.reduce((n, f) => n + fn(f), 0);
  const worn = s.firms.filter((f) => f.cond <= 80);
  const old = s.firms.filter((f) => f.fresh <= 80);
  const stale = s.firms.filter(isStale);
  const gift = s.firms.filter((f) => bonusesLeft(s, f) > 0 && (f.slump > 0 || f.morale < 60));
  const only = (ids: string[], move: typeof maintainFirm): typeof maintainFirm => (g, id) => (ids.includes(id) ? move(g, id) : { ok: false, message: '' });
  const bulk = [
    { icon: 'wrench', title: 'Bakım', need: worn, cost: sum(worn, (f) => maintainCost(f, cpi)), move: maintainFirm, done: 'bakım yapıldı.', idle: 'Hepsi bakımlı' },
    { icon: 'creation', title: 'Ürün ve hizmet yenileme', need: old, cost: sum(old, (f) => renewCost(f, cpi)), move: renewProducts, done: 'yenilendi.', idle: 'Hepsi taze' },
    { icon: 'tag-edit', title: 'Fiyat ve maaş', need: stale, cost: 0, move: relabel, done: 'fiyat ve maaşlar güncellendi.', idle: 'Hepsi güncel' },
    { icon: 'gift', title: 'İkramiye', need: gift, cost: sum(gift, (f) => bonusCost(s, f)), move: giveBonus, done: 'ikramiye dağıtıldı.', idle: 'Moral yerinde' },
  ];
  return (
    <View style={{ flex: 1 }}>
      <TopBar back="Yönetim merkezi" />
      <Screen>
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <View><T v="small">Bütün işlerin aylık kârı</T><T v="big" c={tone(total)}>{signedTl(total)}</T></View>
            <View style={{ alignItems: 'flex-end' }}><T v="small">Farklı iş</T><T v="big">{count}</T></View>
          </Row>
          {s.roof === null ? (
            <>
              <T>{count >= ROOF_AT ? 'Hepsini tek çatı altında toplayabilirsin: toplu işlemler açılır, ortak satın alma girdileri %2 ucuzlatır.' : `${ROOF_AT} farklı işin olunca çatı holdinge geçersin; toplu yönetim o zaman açılır.`}</T>
              {count >= ROOF_AT ? <Btn label={`Çatı holdinge geç · ${tl(roofCost(s))}`} icon="home-roof" disabled={s.cash < roofCost(s)} onPress={() => act(raiseRoof)} /> : <Row><Meter label={`Çatı holdinge doğru: ${count} / ${ROOF_AT}`} value={(count / ROOF_AT) * 100} color={C.petrol} /></Row>}
            </>
          ) : <T v="small">Çatı holding: ortak satın alma girdileri %2 ucuzlatıyor.</T>}
        </Card>

        {s.roof !== null && s.firms.length ? (
          <Section title="Toplu işlemler">
            <Card>
              {bulk.map((b) => (
                <Row key={b.title} style={{ gap: 10 }}>
                  <Sym name={b.icon} size={24} color={C.petrol} />
                  <View style={{ flex: 1 }}><T v="label">{b.title}</T><T v="small">{b.need.length ? `${b.need.length} işletme${b.cost ? `, ${tl(b.cost)}` : ''}` : b.idle}</T></View>
                  <Btn small label="Hepsine uygula" disabled={!b.need.length || s.cash < b.cost} onPress={() => act((g) => forAllFirms(g, only(b.need.map((f) => f.id), b.move), b.done))} />
                </Row>
              ))}
            </Card>
          </Section>
        ) : null}

        <Section title="İşletmeler" aside={`${s.firms.length}`}>
          <Card style={{ padding: 0, gap: 0 }}>
            {firms.map(({ f, tip, profit }, i) => <Line key={f.id} first={i === 0} icon={SECTORS[f.sector].icon} title={f.name} body={tip.bad ? tip.text : SECTORS[f.sector].stages[f.stage]} bad={tip.bad} profit={profit} to={`/sirket/${f.id}`} />)}
            {firms.length === 0 ? <T style={{ padding: 14 }}>Henüz işletmen yok.</T> : null}
          </Card>
          <Btn kind="plain" icon="store-plus" label="Yeni sektöre gir" onPress={() => router.push('/yeni')} />
        </Section>
        {s.firms.length + s.sites.length ? (
          <Card style={{ padding: 0, gap: 0 }}>
            <Line first icon="bullhorn" title="Dünya reklamı" body={adWait(s) > 0 ? `${adWait(s)} gün sonra yeniden hazır` : 'Hazır: yılda bir kez bütün dünyaya reklam ver'} to="/reklam" />
          </Card>
        ) : null}
        <Section title="Dijital işler">
          <Card style={{ padding: 0, gap: 0 }}>
            {sites.map(({ x, tip, profit }, i) => <Line key={x.id} first={i === 0} icon="web" title={x.name} body={tip.bad ? tip.text : `${compact(x.users)} kullanıcı`} bad={tip.bad} profit={profit} to={`/site/${x.id}`} />)}
            <Line first={!sites.length} icon="plus" title="Site kur" body="Forumdan sosyal ağa altı tür" to="/siteler" />
          </Card>
        </Section>
        {fields.length ? (
          <Section title="Dünyadaki işletmeler" aside={`${fields.length} / ${MAX_RUN}`}>
            <Card style={{ padding: 0, gap: 0 }}>
              {fields.map((r, i) => <Line key={r.id} first={i === 0} icon={RIGHTS[r.kind].icon} title={fieldName(r)} body={(r.run?.cond ?? 100) < 50 ? 'Donanım yıprandı, bakım gerek' : NATION[r.to].name} bad={(r.run?.cond ?? 100) < 50} profit={rightIncome(s, r) * s.macro.fx} to={`/saha/${r.id}`} />)}
            </Card>
          </Section>
        ) : null}
        <Section title="Finans ve grup">
          <Card style={{ padding: 0, gap: 0 }}>
            {s.finance ? <Line first icon="hand-coin" title={s.finance.name} body={financeNote(s, s.finance).bad ? financeNote(s, s.finance).text : `${num(people(s, s.finance.book))} müşteri, özkaynak ${tl(financeValue(s))}`} bad={financeNote(s, s.finance).bad} profit={bank} to="/finans" />
              : <Line first icon="hand-coin" title="Finans şirketi" body="$3 milyar net servette açılır" to="/finans" />}
            {s.nations ? <Line icon="earth" title="Ülkeler" body={warsOf(s.nations).length ? `${warsOf(s.nations).length} savaş sürüyor, ${mineCount(s)} dost yönetim` : `${rankOf(worldPower(s)).name}, ${s.nations.loans.length} kredi, ${mineCount(s)} dost yönetim`} bad={s.nations.loans.some((l) => l.late && !l.court)} profit={states} to="/devlet" />
              : <Line icon="earth" title="Ülkeler" body="$2 milyar net servette açılır" to="/devlet" />}
            <Line icon="domain" title="Holding grubu" body={s.group.length ? `${s.group.length} ortaklık, ${s.group.filter((x) => x.share >= CONTROL).length} yönetim, ${tl(groupValue(s))}` : 'Rakip ya da büyük şirket satın al'} profit={s.group.length ? shares : undefined} to="/grup" />
          </Card>
        </Section>
      </Screen>
    </View>
  );
}

function Line({ icon, title, body, bad, profit, to, first }: { icon: string; title: string; body: string; bad?: boolean; profit?: number; to: Href; first?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => (to === '/devlet' ? router.dismissTo(to) : router.push(to))} style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 60, paddingHorizontal: 14, paddingVertical: 8, borderTopWidth: first ? 0 : 1, borderTopColor: C.line }, pressed && { backgroundColor: C.soft }]}>
      <Sym name={icon} size={24} color={C.petrol} />
      <View style={{ flex: 1 }}><T v="label">{title}</T><T v="small" c={bad ? C.down : undefined}>{body}</T></View>
      {profit === undefined ? null : <T v="num" c={tone(profit)}>{signedTl(profit)}</T>}
      <Sym name="chevron-right" size={18} color={C.muted} />
    </Pressable>
  );
}
