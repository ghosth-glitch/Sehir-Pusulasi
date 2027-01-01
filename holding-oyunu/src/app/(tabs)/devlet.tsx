import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

import { date, pct, tl, usd } from '@/game/format';
import { BRIBES } from '@/game/fields';
import {
  bribe, BRIBE_BAN, bribeBlock, bribeOdds, bribeRisk, buyRight, bulkOp, bulkPlan, callSummit, callTruce, freeRight, frontFor, fieldName, gdpOf, gripOf, hasRight, LOAN_MIN, lentTo, lendAll, lendTo, loanRateFor, loanWorth, mineCount, monthlyInterest, NATION, NATION_IDS, NATIONS_UNLOCK_USD, opBlock, opCost, opOdds, OPS, PURPOSES,
  purposesFor, RANKS, RIGHT_IDS, RIGHT_PREMIUM, RIGHT_SALE, rightBlock, rightIncome, rightName, RIGHTS, rightsMonthly, rightWorth, sellRight, swapCover, swapRight, totalRoom, warOf, warsOf, rankOf, roomOf, SELL_CUT, sellLoan, SETTLE, solveLate, startOp, takeOver, SUMMIT_POWER, summitCost, TERMS, tributeOf, worldPower, type BulkOp, type OpId, type Purpose,
} from '@/game/nations';
import { PLEA, REGIONS } from '@/game/nationData';
import { scenarioOf } from '@/game/scenarios';
import type { GameState, NationId, NationLoan, NationRight, Nations, RightId, War } from '@/game/types';
import { netWorthUsd } from '@/game/wealth';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { AmountPicker, Btn, Card, ConfirmBtn, Meter, Row, Screen, Section, Sym, T } from '@/ui/kit';
import { useNationView } from '@/ui/nationView';
import { Chips } from '@/ui/News';
import { C, tone } from '@/ui/theme';

const Cell = ({ k, v, c, right }: { k: string; v: string; c?: string; right?: boolean }) => <View style={{ flex: 1, alignItems: right ? 'flex-end' : 'flex-start' }}><T v="small">{k}</T><T v="num" c={c}>{v}</T></View>;
const Flag = ({ id }: { id: NationId }) => <Text accessibilityLabel={`${NATION[id].name} bayrağı`} style={{ fontSize: 30, lineHeight: 38, width: 40, textAlign: 'center' }}>{NATION[id].flag}</Text>;
const TERM_CHIPS = TERMS.map((d) => ({ id: String(d), label: d === 180 ? '6 ay' : `${d / 360} yıl` }));
const OP_ICON: Record<OpId, string> = { yardim: 'hand-heart', medya: 'television-classic', secim: 'vote', hareket: 'bullhorn' };

export default function NationsScreen() {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const n = s.nations;
  const [open, setOpen] = useState<NationId | null>(null);
  const [area, setArea] = useState('hepsi');
  const [shown, setShown] = useState(10);
  const { view, show } = useNationView();
  const [allLoans, setAllLoans] = useState(false);
  const worth = netWorthUsd(s);

  if (!n) {
    return (
        <Screen>
          <Card>
            <View style={{ alignItems: 'center' }}><Art name="olay-devlet_kredi" size={220} fallback="bank" /></View>
            <T v="title">Ülkelere borç verecek kadar büyü</T>
            <T>Dünyanın 64 ülkesine kredi ver, savaşta taraf tut ya da barışı fonla. Ödeyemeyen devletin petrolünü, madenini, havayolunu, otoyolunu devral. Etkin arttıkça yönetimleri değiştirebilir, dünyada son sözü söyleyebilirsin.</T>
            <Row><Meter label={`Net servet: ${usd(worth)} / ${usd(NATIONS_UNLOCK_USD)}`} value={Math.min(100, (worth / NATIONS_UNLOCK_USD) * 100)} color={C.petrol} /></Row>
            {worth >= NATIONS_UNLOCK_USD ? <T v="small">Büyükelçiler yolda; birkaç gün içinde kapını çalacaklar.</T> : null}
          </Card>
        </Screen>
    );
  }

  const power = worldPower(s);
  const rank = rankOf(power);
  const next = RANKS[RANKS.indexOf(rank) + 1];
  const tribute = NATION_IDS.reduce((x, id) => x + tributeOf(s, id), 0);
  const saga = scenarioOf(s);
  const canSummit = saga && saga.id !== 'savas' && saga.id !== 'yapayzeka';
  const card = (id: NationId) => <NationCard key={id} s={s} n={n} id={id} open={open === id} toggle={() => setOpen(open === id ? null : id)} />;
  const rights = [...(n.rights ?? [])].sort((a, b) => rightIncome(s, b) - rightIncome(s, a));
  const list = NATION_IDS.filter((id) => (area === 'hepsi' || (area === 'dost' ? n.list[id].mine > 0 : area === 'borclu' ? lentTo(s, id) > 0 : area === 'petrol' || area === 'gaz' || area === 'maden' ? hasRight(id, area) : NATION[id].region === area)));
  const loans = [...n.loans].sort((a, b) => Number(!!b.late && !b.court) - Number(!!a.late && !a.court) || a.due - b.due);
  const wars = warsOf(n);
  const due = loans.filter((l) => l.late && !l.court).length;
  const count = (x: number) => (x ? ` (${x})` : '');
  const views = [
    { id: 'ulke' as const, label: 'Ülkeler' },
    { id: 'savas' as const, label: `Savaşlar${count(wars.length)}` },
    { id: 'kredi' as const, label: due ? `Krediler (${due} gecikmiş)` : `Krediler${count(loans.length)}` },
    { id: 'hak' as const, label: `Haklar${count(rights.length)}` },
    { id: 'toplu' as const, label: 'Toplu işlem' },
    { id: 'defter' as const, label: 'Defter' },
  ];
  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 14, paddingVertical: 8, backgroundColor: C.card, borderBottomWidth: 1, borderBottomColor: C.line }}><Chips items={views} value={view} onChange={show} /></View>
      <Screen key={view}>
        {view === 'ulke' ? <Card>
          <Row style={{ gap: 10 }}>
            <Art name="olay-devlet_kredi" size={112} fallback="bank" />
            <View style={{ flex: 1 }}><T v="small">Dünya gücün</T><T v="big">{Math.round(power)} / 100</T><T v="label">{rank.name}</T><T v="small">{mineCount(s)} / {NATION_IDS.length} ülkede dost yönetim</T></View>
          </Row>
          <Row><Meter label={next ? `${Math.round(next.at)} olunca: ${next.name}` : 'Zirvedesin'} value={power} mark={next?.at} color={C.petrol} /></Row>
          <Row><Cell k="Alacağın" v={usd(n.loans.reduce((x, l) => x + l.usd, 0))} /><Cell k="Aylık gelir" v={usd(monthlyInterest(s) + tribute + rightsMonthly(s))} /><Cell k="Batan" v={usd(n.lost)} c={n.lost > 0 ? C.down : undefined} right /></Row>
        </Card> : null}

        {view === 'savas' ? (wars.length ? wars.map((w) => <WarCard key={w.a} s={s} n={n} w={w}>{[w.a, w.b].map(card)}</WarCard>) : <Card><T>Şu an savaş yok. Gerginliği yükselen ülkelerde yeniden çıkabilir.</T></Card>) : null}

        {view === 'toplu' ? <BulkCard s={s} /> : null}

        {view === 'ulke' && power >= SUMMIT_POWER ? (
          <Section title="Dünya zirvesi">
            <Card>
              <Row style={{ gap: 10 }}><Art name="olay-devlet_baris" size={96} fallback="earth" still={!n.summit} /><T style={{ flex: 1 }}>{n.summit ? `Liderler ${Math.max(0, n.summit.due - s.day)} gün sonra toplanıyor.` : canSummit ? `“${saga.name}” için liderleri topla. Yüzde 55 olasılıkla kriz biter.` : 'Dünya krizi çıkınca liderleri masaya çağırabilirsin.'}</T></Row>
              {n.summit ? null : <Btn label={`Zirve topla · ${usd(summitCost(s))}`} disabled={!canSummit || n.summitRest > s.day || s.cash < summitCost(s) * s.macro.fx} onPress={() => void act(callSummit)} />}
              {!n.summit && n.summitRest > s.day ? <T v="small">Yeni zirve için {n.summitRest - s.day} gün var.</T> : null}
            </Card>
          </Section>
        ) : null}

        {view !== 'kredi' ? null : loans.length ? (
          <Section title="Verdiğin krediler" aside={`${loans.length}`}>
            {(allLoans ? loans : loans.filter((l, i) => i < 4 || (l.late && !l.court))).map((l) => <LoanCard key={l.id} s={s} l={l} />)}
            {loans.length > 4 ? <Btn kind="plain" label={allLoans ? 'Kısalt' : `Hepsini göster (${loans.length})`} onPress={() => setAllLoans((x) => !x)} /> : null}
          </Section>
        ) : <Card><T>Henüz kredi vermedin.</T><Btn label="Ülke seç" onPress={() => show('ulke')} /></Card>}

        {view !== 'hak' ? null : rights.length ? (
          <Section title="İşletme hakların" aside={`Ayda ${usd(rightsMonthly(s))}`}>
            {rights.map((r) => <RightCard key={r.id} s={s} r={r} />)}
          </Section>
        ) : <Card><T>Henüz işletme hakkın yok. Borcunu ödeyemeyen devletten devralabilir, ülke kartından satın alabilir ya da rüşvetle şansını deneyebilirsin.</T><Btn label="Ülke seç" onPress={() => show('ulke')} /></Card>}

        {view === 'ulke' ? <Section title="Ülkeler" aside={`${list.length}`}>
          <Chips items={AREAS} value={area} onChange={(x) => { setArea(x); setShown(10); }} />
          {list.length ? list.slice(0, shown).map(card) : <Card><T>{area === 'dost' ? 'Henüz dost yönetimin yok.' : area === 'borclu' ? 'Sana borcu olan ülke yok.' : 'Bu bölgede ülke yok.'}</T></Card>}
          {list.length > shown ? <Btn kind="plain" label={`Daha fazla ülke (${list.length - shown})`} onPress={() => setShown((x) => x + 20)} /> : null}
        </Section> : null}

        {view !== 'defter' ? null : n.log.length ? (
          <Section title="Defter">
            <Card style={{ gap: 0, paddingVertical: 4 }}>
              {n.log.slice(0, 14).map((l, i) => <Row key={`${l.day}-${i}-${l.text}`} style={{ gap: 10, paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}><View style={{ flex: 1 }}><T>{l.text}</T><T v="small">{date(l.day)}</T></View>{l.usd === undefined ? null : <T v="num" c={tone(l.usd)}>{l.usd > 0 ? '+' : ''}{usd(l.usd)}</T>}</Row>)}
            </Card>
          </Section>
        ) : <Card><T>Defter boş. Kredi, savaş ve seçim sonuçları buraya yazılır.</T></Card>}
        <T v="small">Faizden ve imtiyazlardan {usd(n.earned)} kazandın, siyasete {usd(n.spent)} harcadın. Ülke adları gerçek, olaylar tamamen kurgudur.</T>
      </Screen>
    </View>
  );
}

const AREAS = [{ id: 'hepsi', label: 'Hepsi' }, { id: 'dost', label: 'Dostlarım' }, { id: 'borclu', label: 'Borçlular' }, { id: 'petrol', label: 'Petrolü olan' }, { id: 'gaz', label: 'Gazı olan' }, { id: 'maden', label: 'Madeni olan' }, ...REGIONS.map((r) => ({ id: r as string, label: r as string }))];

const BULK: { op: BulkOp; label: string; idle: string }[] = [
  { op: 'secim', label: 'Seçimlere gir', idle: 'Etkin 35’i geçen, seçime uygun ülke yok.' },
  { op: 'medya', label: 'Medya al', idle: 'Uygun ülke yok ya da kasan yetmiyor.' },
  { op: 'yardim', label: 'Dostlara yardım', idle: 'Yardım gereken dost ülke yok.' },
];
/** Büyük parayı tek tek uğraşmadan dağıtır */
function BulkCard({ s }: { s: GameState }) {
  const act = useGame((x) => x.act);
  const [term, setTerm] = useState('360');
  const room = totalRoom(s);
  return (
    <Section title="Toplu işlemler">
      <Card>
        <T v="label">Bütün dünyaya kredi</T>
        <T v="small">Tutar, barıştaki ülkelere büyüklüklerine göre bölünür. Toplam {usd(room)} borçlanabilirler.</T>
        <Chips items={TERM_CHIPS} value={term} onChange={setTerm} />
        <AmountPicker max={Math.min(s.cash, room * s.macro.fx)} note={(a) => <T v="small">{usd(a / s.macro.fx)} eder.</T>} actions={[{ label: 'Hepsine dağıt', disabled: s.cash < 1 || room < LOAN_MIN, onPress: (a) => act((g) => lendAll(g, a, Number(term))) }]} />
        {BULK.map(({ op, label, idle }) => {
          const { ids, cost } = bulkPlan(s, op);
          return (
            <View key={op} style={{ gap: 6, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 10 }}>
              <Row style={{ gap: 10 }}><Sym name={OP_ICON[op]} size={24} color={C.petrol} /><View style={{ flex: 1 }}><T v="label">{label}</T><T v="small">{ids.length ? `${ids.length} ülke, toplam ${usd(cost)}` : idle}</T></View></Row>
              {ids.length ? <ConfirmBtn kind="plain" label={`${label} · ${usd(cost)}`} confirm={`${ids.length} ülkede ${tl(cost * s.macro.fx)} harcanır ve geri gelmez.`} onPress={() => void act((g) => bulkOp(g, op))} /> : null}
            </View>
          );
        })}
      </Card>
    </Section>
  );
}

function RightCard({ s, r }: { s: GameState; r: NationRight }) {
  const act = useGame((x) => x.act);
  const [open, setOpen] = useState(false);
  const worth = rightWorth(s, r);
  const income = rightIncome(s, r);
  const mine = !!r.run && !r.run.left;
  return (
    <Card style={mine ? { borderLeftWidth: 5, borderLeftColor: C.sign } : undefined}>
      <Pressable accessibilityRole="button" accessibilityState={mine ? undefined : { expanded: open }} onPress={() => (mine ? router.push(`/saha/${r.id}`) : setOpen((x) => !x))}>
        <Row style={{ gap: 10 }}>
          <Art name={RIGHTS[r.kind].art} fallback={RIGHTS[r.kind].icon} size={46} still />
          <View style={{ flex: 1 }}><T v="label">{fieldName(r)}</T><T v="small">{mine ? 'Sen yönetiyorsun' : r.part > 0.995 ? 'Tamamı' : `Payın ${pct(r.part, r.part < 0.1 ? 1 : 0)}`}, {Math.ceil((r.until - s.day) / 360)} yıl kaldı</T></View>
          <View style={{ alignItems: 'flex-end' }}><T v="num" c={tone(income)}>{income > 0 ? '+' : ''}{usd(income)}</T><T v="small">ayda</T></View>
          {mine ? <Sym name="chevron-right" size={22} color={C.muted} /> : null}
        </Row>
      </Pressable>
      {!mine && open ? (
        <>
          <Row><Cell k="Bugünkü değeri" v={usd(worth)} /><Cell k="Kazandırdığı" v={usd(r.got)} right /></Row>
          <T v="small">{RIGHTS[r.kind].note} Güven düşer, gerginlik artarsa ülke hakkı geri alabilir.</T>
          <Btn icon="account-hard-hat" label="Yönetimi devral" onPress={() => { if (act((g) => takeOver(g, r.id))) router.push(`/saha/${r.id}`); }} />
          <ConfirmBtn kind="plain" label={`Hakkı sat · ${usd(worth * RIGHT_SALE)}`} confirm="Değerinin altında satılır, aylık gelir kesilir." onPress={() => void act((g) => sellRight(g, r.id))} />
        </>
      ) : null}
    </Card>
  );
}

const rightChips = (s: GameState, id: NationId) => RIGHT_IDS.filter((k) => freeRight(s, id, k) > 0).map((k) => ({ id: k, label: RIGHTS[k].name }));

/** Ödeyemeyen ülkenin teklifi ve oyuncunun isteyebileceği öteki haklar */
function SwapBox({ s, l }: { s: GameState; l: NationLoan }) {
  const act = useGame((x) => x.act);
  const [picked, setPicked] = useState<RightId | null>(null);
  const chips = rightChips(s, l.to);
  if (!chips.length) return <T v="small">Bu ülkenin devredecek hakkı kalmadı.</T>;
  const kind = [picked, l.offer].find((k) => k && chips.some((c) => c.id === k)) ?? chips[0].id;
  const { debt, worth } = swapCover(s, l, kind);
  return (
    <View style={{ gap: 8, backgroundColor: '#F4EFE2', borderRadius: 10, padding: 14 }}>
      <Row style={{ gap: 10 }}><Art name={RIGHTS[kind].art} fallback={RIGHTS[kind].icon} size={52} still /><T style={{ flex: 1 }}>{l.offer ? `“Borcu ödeyemeyiz. ${PLEA[l.offer]}”` : 'Borcuna karşılık bir hak isteyebilirsin.'}</T></Row>
      <Chips items={chips} value={kind} onChange={setPicked} />
      <T v="small">{rightName(l.to, kind)}: {usd(debt)} borç silinir, {usd(worth)} değerinde 30 yıllık hak alırsın.{debt < l.usd * 0.999 ? ` Geriye ${usd(l.usd - debt)} borç kalır.` : ''}{l.offer && kind !== l.offer ? ' Önermedikleri hakkı daha pahalıya verirler.' : ''}</T>
      <Btn small label="Hakkı devral" onPress={() => void act((g) => swapRight(g, l.id, kind))} />
    </View>
  );
}

function BuyRights({ s, id }: { s: GameState; id: NationId }) {
  const act = useGame((x) => x.act);
  const [picked, setPicked] = useState<RightId | null>(null);
  const chips = rightChips(s, id);
  const block = rightBlock(s, id);
  const kind = picked && chips.some((c) => c.id === picked) ? picked : chips[0]?.id;
  if (!kind) return <T v="small">Bütün işletme hakları devredildi.</T>;
  const all = freeRight(s, id, kind) * RIGHT_PREMIUM;
  return (
    <>
      <Chips items={chips} value={kind} onChange={setPicked} />
      <T v="small">{rightName(id, kind)}. Tamamı {usd(all)}, süresi 30 yıl. {RIGHTS[kind].note}</T>
      {block ? <T v="small" c={C.down}>{block}</T> : <AmountPicker key={kind} max={Math.min(s.cash, all * s.macro.fx)} note={(a) => <T v="small">{usd(a / s.macro.fx)} eder, {pct(Math.min(1, a / s.macro.fx / all), 0)} pay alırsın.</T>} actions={[{ label: 'Hakkı satın al', disabled: s.cash < LOAN_MIN * s.macro.fx, onPress: (a) => act((g) => buyRight(g, id, kind, a)) }]} />}
    </>
  );
}

function BribeBox({ s, id }: { s: GameState; id: NationId }) {
  const act = useGame((x) => x.act);
  const [picked, setPicked] = useState<RightId | null>(null);
  const [tier, setTier] = useState(1);
  const chips = rightChips(s, id);
  const block = bribeBlock(s, id);
  const kind = picked && chips.some((c) => c.id === picked) ? picked : chips[0]?.id;
  if (!kind) return <T v="small">Bütün işletme hakları devredildi.</T>;
  if (block) return <T v="small" c={C.down}>{block}</T>;
  const { ratio, note } = BRIBES[tier];
  const all = freeRight(s, id, kind);
  const odds = bribeOdds(s, id, tier);
  return (
    <>
      <Row style={{ gap: 10 }}><Art name="olay-rusvet" size={84} fallback="email-seal" /><T style={{ flex: 1 }}>Güven ya da dost yönetim gerekmez. Tutarsa işletme senin olur, başına sen geçersin. Tutmazsa para gider.</T></Row>
      <Chips items={chips} value={kind} onChange={setPicked} />
      <Chips items={BRIBES.map((b, i) => ({ id: String(i), label: b.name }))} value={String(tier)} onChange={(x) => setTier(Number(x))} />
      <T v="small">{note}</T>
      <Row><Cell k="Tutma ihtimali" v={pct(odds, 0)} c={C.up} /><Cell k="Yakalanma ihtimali" v={pct((1 - odds) * bribeRisk(s, id), 0)} c={C.down} right /></Row>
      <AmountPicker
        key={`${kind}-${tier}`}
        max={Math.min(s.cash, all * ratio * s.macro.fx)}
        note={(a) => { const d = a / s.macro.fx; return d < LOAN_MIN * 0.9999 ? <T v="small" c={C.down}>En az {usd(LOAN_MIN)}, yani {tl(LOAN_MIN * s.macro.fx)} gerekir.</T> : <T v="small">{usd(d)} zarf. Tutarsa {rightName(id, kind)} için {pct(Math.min(1, d / ratio / all), 0)} pay alırsın, değeri {usd(d / ratio)}.</T>; }}
        actions={[{ label: 'Zarfı ver', disabled: s.cash < LOAN_MIN * s.macro.fx, onPress: (a) => act((g) => bribe(g, id, kind, tier, a)) }]}
      />
      <T v="small">Yakalanırsan zarfın yarısı kadar ceza ödersin, ülkeye {BRIBE_BAN} gün giremezsin.</T>
    </>
  );
}
function WarCard({ s, n, w, children }: { s: GameState; n: Nations; w: War; children: ReactNode }) {
  const act = useGame((x) => x.act);
  const ahead = w.front > 0 ? w.a : w.b;
  const lead = Math.abs(w.front);
  const friend = !!(n.list[w.a].mine || n.list[w.b].mine);
  const colorOf = (id: NationId) => NATION[id].color;
  return (
    <Section title={`${NATION[w.a].name} – ${NATION[w.b].name} savaşı`} aside={`${s.day - w.from}. gün`}>
      <Card style={{ backgroundColor: '#F4EFE2' }}>
        <View style={{ alignItems: 'center' }}><Art name="olay-devlet_cephe" size={w === n.war ? 180 : 120} fallback="sword-cross" /></View>
        <T v="label">{lead < 15 ? 'Cephe başa baş' : lead < 50 ? `${NATION[ahead].name} ilerliyor` : lead < 80 ? `${NATION[ahead].name} üstün` : `${NATION[ahead].name} zafere çok yakın`}</T>
        <View accessible accessibilityLabel={`Cephe: ${NATION[ahead].name} ${Math.round(lead)} önde`} style={{ flexDirection: 'row', height: 18, borderRadius: 9, overflow: 'hidden' }}>
          <View style={{ flex: 100 + w.front, backgroundColor: colorOf(w.a) }} /><View style={{ width: 3, backgroundColor: '#FFFFFF' }} /><View style={{ flex: 100 - w.front, backgroundColor: colorOf(w.b) }} />
        </View>
        <Row style={{ justifyContent: 'space-between' }}><T v="small">{NATION[w.a].flag} {NATION[w.a].name}</T><T v="small">{NATION[w.b].name} {NATION[w.b].flag}</T></Row>
        <Row><Meter label="Ateşkese yakınlık" value={w.peace} color={C.up} /></Row>
        <T v="small">Savunma kredisi cepheyi iter ama sonucu garanti etmez. Yenilen tarafa verdiğin para batar: savunma kredisinin tamamı, ötekilerin yarısı gider. İki orduyu birden fonlarsan haber sızabilir.</T>
        {friend && !w.called ? <Btn icon="handshake" label="Dost yönetimden ateşkes iste" onPress={() => void act((g) => callTruce(g, w.a))} /> : null}
        <T v="label">Kredi vermek için bir taraf seç:</T>
      </Card>
      {children}
    </Section>
  );
}

function LoanCard({ s, l }: { s: GameState; l: NationLoan }) {
  const act = useGame((x) => x.act);
  const bad = !!l.late && !l.court;
  const w = s.nations && warOf(s.nations, l.to);
  const risky = w && frontFor(w, l.to) < -15;
  const worth = loanWorth(s, l);
  return (
    <Card style={bad || risky ? { borderLeftWidth: 5, borderLeftColor: C.down } : undefined}>
      <Row style={{ gap: 10 }}>
        <Flag id={l.to} />
        <View style={{ flex: 1 }}><T v="label">{NATION[l.to].name}, {PURPOSES[l.why].name.toLocaleLowerCase('tr')}</T><T v="small">{l.court ? `Davalık, karar ${Math.max(0, l.court - s.day)} gün sonra` : bad ? `${s.day - l.late} gündür ödemiyor` : `Yıllık ${pct(l.rate)}, vadeye ${Math.max(0, l.due - s.day)} gün`}</T></View>
        <View style={{ alignItems: 'flex-end' }}><T v="num">{usd(l.usd)}</T><T v="small">Faiz {usd(l.got)}</T></View>
      </Row>
      {risky && !l.court ? <T v="small" c={C.down}>Cephe kötüye gidiyor. Bu ülke yenilirse {l.why === 'savunma' ? 'paranın tamamı' : 'paranın yarısı'} batar.</T> : null}
      {bad ? (
        <>
          <SwapBox s={s} l={l} />
          <Row style={{ gap: 8 }}>
            <Btn small kind="plain" label="1 yıl uzat" disabled={l.soft} style={{ flex: 1 }} onPress={() => void act((g) => solveLate(g, l.id, 'uzat'))} />
            <Btn small kind="plain" label={`${usd(l.usd * SETTLE)} al, kapat`} style={{ flex: 1 }} onPress={() => void act((g) => solveLate(g, l.id, 'indirim'))} />
          </Row>
          <ConfirmBtn label="Dava aç" confirm="Karar 8 ay sürer; paranın dörtte biriyle dörtte üçü arası döner. Ülkenin sana güveni çöker." onPress={() => void act((g) => solveLate(g, l.id, 'dava'))} />
        </>
      ) : l.court ? null : <ConfirmBtn kind="plain" label={`Alacağı devret · ${usd(worth * SELL_CUT)}`} confirm={`${usd(l.usd - worth * SELL_CUT)} eksiğine satılır, para hemen kasana girer.`} onPress={() => void act((g) => sellLoan(g, l.id))} />}
    </Card>
  );
}

function NationCard({ s, n, id, open, toggle }: { s: GameState; n: Nations; id: NationId; open: boolean; toggle: () => void }) {
  const act = useGame((x) => x.act);
  const [picked, setPicked] = useState<Purpose | null>(null);
  const [term, setTerm] = useState('360');
  const x = n.list[id];
  const list = purposesFor(s, id);
  const why = picked && list.includes(picked) ? picked : list[0];
  const room = roomOf(s, id, why);
  const grip = gripOf(s, id);
  const rate = loanRateFor(s, id, why);
  const op = n.ops.find((o) => o.to === id);
  const war = !!warOf(n, id);
  const lent = lentTo(s, id);
  const stuck = n.loans.some((l) => l.to === id && (l.late || l.court));
  return (
    <Card style={x.mine ? { borderLeftWidth: 5, borderLeftColor: C.up } : undefined}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={toggle}>
        <Row style={{ gap: 10 }}>
          <Flag id={id} />
          <View style={{ flex: 1 }}><T v="label">{NATION[id].name}</T><T v="small" c={war ? C.down : x.mine ? C.up : undefined}>{war ? 'Savaşta' : x.ban > s.day ? `Kapısı sana kapalı, ${x.ban - s.day} gün` : x.mine ? 'Dost yönetim' : x.ruin > s.day ? 'Savaş yaralarını sarıyor' : `Ekonomisi ${usd(gdpOf(s, id))}`}</T></View>
          <View style={{ alignItems: 'flex-end' }}><T v="small">Etkin</T><T v="num">{Math.round(grip)}</T></View>
          <Sym name={open ? 'chevron-up' : 'chevron-down'} size={22} color={C.muted} />
        </Row>
      </Pressable>
      {open ? (
        <>
          <T>{NATION[id].note} Bölge: {NATION[id].region}. Ekonomisi {usd(gdpOf(s, id))}.</T>
          <Row style={{ gap: 14 }}><Meter label="Gerginlik" value={x.stress} color={x.stress > 55 ? C.down : C.sign} /><Meter label="Sana güven" value={x.trust} color={C.up} /></Row>
          {x.mine ? <T v="small">İmtiyazlardan ayda {usd(tributeOf(s, id))} geliyor. Gerginlik yükselirse dost yönetim devrilebilir.</T> : null}

          <T v="title">Kredi ver</T>
          {stuck ? <T c={C.down}>Önce bu ülkenin geciken borcunu çöz.</T> : x.ban > s.day ? <T c={C.down}>Sınır dışı edildin; {x.ban - s.day} gün iş yapamazsın.</T> : room < LOAN_MIN ? <T>Bu ülke daha fazla borçlanamaz. Alacağın {usd(lent)}.</T> : (
            <>
              <Chips items={list.map((p) => ({ id: p, label: PURPOSES[p].name }))} value={why} onChange={setPicked} />
              <T v="small">{PURPOSES[why].note}</T>
              <Chips items={TERM_CHIPS} value={term} onChange={setTerm} />
              <Row><Cell k="Yıllık faiz" v={pct(rate)} /><Cell k="En çok" v={usd(room)} right /></Row>
              <AmountPicker
                max={Math.min(s.cash, room * s.macro.fx)}
                note={(a) => { const d = a / s.macro.fx; return d < LOAN_MIN * 0.9999 ? <T v="small" c={C.down}>En az {usd(LOAN_MIN)}, yani {tl(LOAN_MIN * s.macro.fx)} gerekir.</T> : <T v="small">{usd(d)} eder. Ayda {usd((d * rate) / 12)} faiz gelir, ana para vade sonunda döner.</T>; }}
                actions={[{ label: 'Krediyi imzala', disabled: s.cash < LOAN_MIN * s.macro.fx, onPress: (a) => act((g) => lendTo(g, id, a, why, Number(term))) }]}
              />
            </>
          )}

          <T v="title">İşletme hakkı al</T>
          <BuyRights s={s} id={id} />

          <T v="title">Rüşvetle dene</T>
          <BribeBox s={s} id={id} />

          <T v="title">Yönetimi etkile</T>
          {op ? <Row style={{ gap: 8 }}><Sym name={OP_ICON[op.op]} size={22} color={C.petrol} /><T v="label" style={{ flex: 1 }}>{op.op === 'secim' ? 'Seçim kampanyası sürüyor' : 'Meydanlar hareketli'}, {Math.max(0, op.due - s.day)} gün kaldı. Şu anki şans {pct(opOdds(s, id, op.op), 0)}.</T></Row> : null}
          {(Object.keys(OPS) as OpId[]).filter((o) => o === 'yardim' || o === 'medya' || (!x.mine && !op)).map((o) => {
            const block = opBlock(s, id, o);
            const cost = opCost(s, id, o);
            const big = o === 'secim' || o === 'hareket';
            return (
              <View key={o} style={{ gap: 6, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 10 }}>
                <Row style={{ gap: 10, alignItems: 'flex-start' }}><Sym name={OP_ICON[o]} size={24} color={C.petrol} /><View style={{ flex: 1 }}><T v="label">{OPS[o].name}</T><T v="small">{OPS[o].note}</T>{big && !block ? <T v="small">Başarı şansı {pct(opOdds(s, id, o), 0)}.</T> : null}{block ? <T v="small" c={C.down}>{block}</T> : null}</View></Row>
                {block ? null : big ? <ConfirmBtn kind="plain" label={`Başlat · ${usd(cost)}`} disabled={s.cash < cost * s.macro.fx} confirm={`${tl(cost * s.macro.fx)} harcanır ve geri gelmez. Emin misin?`} onPress={() => void act((g) => startOp(g, id, o))} />
                  : <Btn small kind="plain" label={`Harca · ${usd(cost)}`} disabled={s.cash < cost * s.macro.fx} onPress={() => void act((g) => startOp(g, id, o))} />}
              </View>
            );
          })}
        </>
      ) : null}
    </Card>
  );
}
