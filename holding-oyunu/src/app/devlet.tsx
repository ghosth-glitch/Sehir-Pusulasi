import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { date, pct, tl, usd } from '@/game/format';
import {
  callSummit, callTruce, frontFor, gdpOf, gripOf, LOAN_MIN, lentTo, lendTo, loanRateFor, loanWorth, mineCount, monthlyInterest, NATION, NATION_IDS, NATIONS_UNLOCK_USD, opBlock, opCost, opOdds, OPS, PURPOSES,
  purposesFor, RANKS, rankOf, roomOf, SELL_CUT, sellLoan, SETTLE, solveLate, startOp, SUMMIT_POWER, summitCost, TERMS, tributeOf, worldPower, type OpId, type Purpose,
} from '@/game/nations';
import { scenarioOf } from '@/game/scenarios';
import type { GameState, NationId, NationLoan, Nations, War } from '@/game/types';
import { netWorthUsd } from '@/game/wealth';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { AmountPicker, Btn, Card, ConfirmBtn, Meter, Row, Screen, Section, Sym, T } from '@/ui/kit';
import { Chips } from '@/ui/News';
import { TopBar } from '@/ui/TopBar';
import { C, tone } from '@/ui/theme';

const Cell = ({ k, v, c, right }: { k: string; v: string; c?: string; right?: boolean }) => <View style={{ flex: 1, alignItems: right ? 'flex-end' : 'flex-start' }}><T v="small">{k}</T><T v="num" c={c}>{v}</T></View>;
const Flag = ({ id, size = 30 }: { id: NationId; size?: number }) => (
  <View style={{ width: size * 1.4, height: size, borderRadius: 4, overflow: 'hidden', flexDirection: 'row', borderWidth: 1, borderColor: C.line }}>
    <View style={{ flex: 1, backgroundColor: NATION[id].colors[0] }} /><View style={{ flex: 1, backgroundColor: NATION[id].colors[1] }} />
  </View>
);
const TERM_CHIPS = TERMS.map((d) => ({ id: String(d), label: d === 180 ? '6 ay' : `${d / 360} yıl` }));
const OP_ICON: Record<OpId, string> = { yardim: 'hand-heart', medya: 'television-classic', secim: 'vote', hareket: 'bullhorn' };

export default function NationsScreen() {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const n = s.nations;
  const [open, setOpen] = useState<NationId | null>(null);
  const worth = netWorthUsd(s);

  if (!n) {
    return (
      <View style={{ flex: 1 }}>
        <TopBar back="Devletler" />
        <Screen>
          <Card>
            <View style={{ alignItems: 'center' }}><Art name="olay-devlet_kredi" size={220} fallback="bank" /></View>
            <T v="title">Ülkelere borç verecek kadar büyü</T>
            <T>Bütçe açığını kapat, savaşta taraf tut ya da barışı fonla. Etkin arttıkça yönetimleri değiştirebilir, dünyada son sözü söyleyebilirsin.</T>
            <Row><Meter label={`Net servet: ${usd(worth)} / ${usd(NATIONS_UNLOCK_USD)}`} value={Math.min(100, (worth / NATIONS_UNLOCK_USD) * 100)} color={C.petrol} /></Row>
            {worth >= NATIONS_UNLOCK_USD ? <T v="small">Büyükelçiler yolda; birkaç gün içinde kapını çalacaklar.</T> : null}
          </Card>
        </Screen>
      </View>
    );
  }

  const power = worldPower(s);
  const rank = rankOf(power);
  const next = RANKS[RANKS.indexOf(rank) + 1];
  const tribute = NATION_IDS.reduce((x, id) => x + tributeOf(s, id), 0);
  const saga = scenarioOf(s);
  const canSummit = saga && saga.id !== 'savas' && saga.id !== 'yapayzeka';
  const card = (id: NationId) => <NationCard key={id} s={s} n={n} id={id} open={open === id} toggle={() => setOpen(open === id ? null : id)} />;
  const loans = [...n.loans].sort((a, b) => Number(!!b.late && !b.court) - Number(!!a.late && !a.court) || a.due - b.due);
  return (
    <View style={{ flex: 1 }}>
      <TopBar back="Devletler" />
      <Screen>
        <Card>
          <Row style={{ gap: 10 }}>
            <Art name="olay-devlet_kredi" size={112} fallback="bank" />
            <View style={{ flex: 1 }}><T v="small">Dünya gücün</T><T v="big">{Math.round(power)} / 100</T><T v="label">{rank.name}</T><T v="small">{mineCount(s)} / 8 ülkede dost yönetim</T></View>
          </Row>
          <Row><Meter label={next ? `${Math.round(next.at)} olunca: ${next.name}` : 'Zirvedesin'} value={power} mark={next?.at} color={C.petrol} /></Row>
          <Row><Cell k="Alacağın" v={usd(n.loans.reduce((x, l) => x + l.usd, 0))} /><Cell k="Aylık gelir" v={usd(monthlyInterest(s) + tribute)} /><Cell k="Batan" v={usd(n.lost)} c={n.lost > 0 ? C.down : undefined} right /></Row>
        </Card>

        {n.war ? <WarCard s={s} n={n} w={n.war}>{[n.war.a, n.war.b].map(card)}</WarCard> : null}

        {power >= SUMMIT_POWER ? (
          <Section title="Dünya zirvesi">
            <Card>
              <Row style={{ gap: 10 }}><Art name="olay-devlet_baris" size={96} fallback="earth" still={!n.summit} /><T style={{ flex: 1 }}>{n.summit ? `Liderler ${Math.max(0, n.summit.due - s.day)} gün sonra toplanıyor.` : canSummit ? `“${saga.name}” için liderleri topla. Yüzde 55 olasılıkla kriz biter.` : 'Dünya krizi çıkınca liderleri masaya çağırabilirsin.'}</T></Row>
              {n.summit ? null : <Btn label={`Zirve topla · ${usd(summitCost(s))}`} disabled={!canSummit || n.summitRest > s.day || s.cash < summitCost(s) * s.macro.fx} onPress={() => void act(callSummit)} />}
              {!n.summit && n.summitRest > s.day ? <T v="small">Yeni zirve için {n.summitRest - s.day} gün var.</T> : null}
            </Card>
          </Section>
        ) : null}

        {loans.length ? <Section title="Verdiğin krediler" aside={`${loans.length}`}>{loans.map((l) => <LoanCard key={l.id} s={s} l={l} />)}</Section> : null}

        <Section title="Ülkeler">
          {NATION_IDS.filter((id) => !isAt(n, id)).map(card)}
        </Section>

        {n.log.length ? (
          <Section title="Defter">
            <Card style={{ gap: 0, paddingVertical: 4 }}>
              {n.log.slice(0, 14).map((l, i) => <Row key={`${l.day}-${i}-${l.text}`} style={{ gap: 10, paddingVertical: 8, borderTopWidth: i ? 1 : 0, borderTopColor: C.line }}><View style={{ flex: 1 }}><T>{l.text}</T><T v="small">{date(l.day)}</T></View>{l.usd === undefined ? null : <T v="num" c={tone(l.usd)}>{l.usd > 0 ? '+' : ''}{usd(l.usd)}</T>}</Row>)}
            </Card>
          </Section>
        ) : null}
        <T v="small">Faizden ve imtiyazlardan {usd(n.earned)} kazandın, siyasete {usd(n.spent)} harcadın. Ülkelerin tamamı hayalîdir.</T>
      </Screen>
    </View>
  );
}

const isAt = (n: Nations, id: NationId) => n.war?.a === id || n.war?.b === id;

function WarCard({ s, n, w, children }: { s: GameState; n: Nations; w: War; children: ReactNode }) {
  const act = useGame((x) => x.act);
  const ahead = w.front > 0 ? w.a : w.b;
  const lead = Math.abs(w.front);
  const friend = !!(n.list[w.a].mine || n.list[w.b].mine);
  const colorOf = (id: NationId) => NATION[id].colors[0];
  return (
    <Section title={`${NATION[w.a].name} – ${NATION[w.b].name} savaşı`} aside={`${s.day - w.from}. gün`}>
      <Card style={{ backgroundColor: '#F4EFE2' }}>
        <View style={{ alignItems: 'center' }}><Art name="olay-devlet_cephe" size={180} fallback="sword-cross" /></View>
        <T v="label">{lead < 15 ? 'Cephe başa baş' : lead < 50 ? `${NATION[ahead].name} ilerliyor` : lead < 80 ? `${NATION[ahead].name} üstün` : `${NATION[ahead].name} zafere çok yakın`}</T>
        <View accessible accessibilityLabel={`Cephe: ${NATION[ahead].name} ${Math.round(lead)} önde`} style={{ flexDirection: 'row', height: 18, borderRadius: 9, overflow: 'hidden' }}>
          <View style={{ flex: 100 + w.front, backgroundColor: colorOf(w.a) }} /><View style={{ width: 3, backgroundColor: '#FFFFFF' }} /><View style={{ flex: 100 - w.front, backgroundColor: colorOf(w.b) }} />
        </View>
        <Row style={{ justifyContent: 'space-between' }}><T v="small">{NATION[w.a].name}</T><T v="small">{NATION[w.b].name}</T></Row>
        <Row><Meter label="Ateşkese yakınlık" value={w.peace} color={C.up} /></Row>
        <T v="small">Savunma kredisi cepheyi iter ama sonucu garanti etmez. Yenilen tarafa verdiğin para batar: savunma kredisinin tamamı, ötekilerin yarısı gider. İki orduyu birden fonlarsan haber sızabilir.</T>
        {friend && !w.called ? <Btn icon="handshake" label="Dost yönetimden ateşkes iste" onPress={() => void act(callTruce)} /> : null}
        <T v="label">Kredi vermek için bir taraf seç:</T>
      </Card>
      {children}
    </Section>
  );
}

function LoanCard({ s, l }: { s: GameState; l: NationLoan }) {
  const act = useGame((x) => x.act);
  const bad = !!l.late && !l.court;
  const w = s.nations?.war;
  const risky = w && (w.a === l.to || w.b === l.to) && frontFor(w, l.to) < -15;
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
          <Row style={{ gap: 8 }}>
            <Btn small label="1 yıl uzat" disabled={l.soft} style={{ flex: 1 }} onPress={() => void act((g) => solveLate(g, l.id, 'uzat'))} />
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
  const room = roomOf(s, id);
  const grip = gripOf(s, id);
  const rate = loanRateFor(s, id, why);
  const op = n.ops.find((o) => o.to === id);
  const war = isAt(n, id);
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
          <T>{NATION[id].note} Ekonomisi {usd(gdpOf(s, id))}.</T>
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
