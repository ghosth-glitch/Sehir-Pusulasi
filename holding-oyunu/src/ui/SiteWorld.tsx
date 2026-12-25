import { Pressable, View } from 'react-native';

import { compact, pct, tl } from '@/game/format';
import { AGENCIES, AGENCY_IDS, CHEAP_CAP, crowdBy, HOME, openRegions, REGION_IDS, REGIONS, STAR_IDS, STARS, STAR_DAYS } from '@/game/global';
import { enterRegion, leaveFee, leaveRegion, PREMIUM_USERS, regionCost, setPremium, signAgency, signStar, siteMonth, starCost, worldBlock } from '@/game/sites';
import type { RegionId, Site } from '@/game/types';
import { useGame, useGameState } from '@/store';

import { Art } from './art';
import { Btn, Card, ConfirmBtn, Meter, Row, Section, Sym, T, Toggle } from './kit';
import { C } from './theme';

const HUE: Record<RegionId | 'tr', string> = { tr: '#C0342A', avrupa: '#3568DC', amerika: '#8E5BD0', latin: '#3DA17A', korfez: '#D9A021', hint: '#E07A5F', dogu: '#D65C94' };

export function WorldTab({ x }: { x: Site }) {
  const s = useGameState();
  const act = useGame((g) => g.act);
  const block = worldBlock(x);
  const mix = crowdBy(x).flatMap((m) => {
    const n = m.share * x.users;
    return m.id !== 'tr' ? [{ key: m.id, name: REGIONS[m.id].name, n, hue: HUE[m.id] }] : [{ key: 'tr', name: 'Türkiye', n: Math.min(HOME, n), hue: HUE.tr }, ...(n > HOME ? [{ key: 'diger', name: 'Kendiliğinden gelen yabancılar', n: n - HOME, hue: '#8795A1' }] : [])];
  });
  const opened = openRegions(x);
  return (
    <>
      <Card>
        <Row style={{ gap: 10 }}>
          <Art name="olay-site_dunya" size={124} fallback="earth" />
          <View style={{ flex: 1, gap: 4 }}><T v="title">{opened.length ? `${opened.length + 1} bölgede yayındasın` : 'Dünyaya açıl'}</T><T v="small">Her yeni bölge sitenin ulaşabileceği kitleyi büyütür. Zengin ülkeler reklamı pahalı öder, kalabalık ülkeler sayı getirir.</T></View>
        </Row>
        <View style={{ flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden', backgroundColor: C.line }}>{mix.map((m) => <View key={m.key} style={{ flex: m.n / x.users, backgroundColor: m.hue }} />)}</View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 2 }}>
          {mix.map((m) => <Row key={m.key} style={{ gap: 5 }}><View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: m.hue }} /><T v="small">{m.name} {compact(m.n)}</T></Row>)}
        </View>
        {block ? <Row style={{ gap: 6 }}><Sym name="lock-outline" size={18} color={C.down} /><T v="label" c={C.down} style={{ flex: 1 }}>{block}</T></Row> : null}
      </Card>
      {REGION_IDS.map((r) => {
        const R = REGIONS[r];
        const w = x.world?.[r];
        const full = regionCost(s, x, r, true);
        const cheap = regionCost(s, x, r, false);
        return (
          <Card key={r} style={{ borderLeftWidth: 6, borderLeftColor: HUE[r] }}>
            <Row style={{ gap: 10 }}>
              {w ? <Art name="olay-site_ofis" size={72} fallback="office-building" still={!w.native} /> : null}
              <View style={{ flex: 1 }}><T v="title">{R.name}</T><T v="small">{R.note}</T></View>
            </Row>
            {w ? (
              <>
                <Row><Meter label={w.native ? 'Tanınırlık, yerel ekip' : `Tanınırlık, makine çevirisi (en çok ${CHEAP_CAP})`} value={w.reach} color={HUE[r]} /></Row>
                {w.star ? <T v="small" c={C.ink}>Sitenin yüzü {STARS[w.star.id].name}, {Math.max(0, w.star.until - s.day)} gün daha.</T> : null}
                {w.native ? null : <Btn small label={`Yerel ekip kur: ${tl(full)}`} disabled={s.cash < full} onPress={() => void act((g) => enterRegion(g, x.id, r, true))} />}
                <ConfirmBtn label="Bölgeden çık" confirm="Ofis kapanır, bu bölgede kazandığın tanınırlık silinir." onPress={() => void act((g) => leaveRegion(g, x.id, r))} />
              </>
            ) : block ? null : (
              <>
                <Btn small label={`Yerel ekiple gir: ${tl(full)}`} disabled={s.cash < full} onPress={() => void act((g) => enterRegion(g, x.id, r, true))} />
                <Btn small kind="plain" label={`Makine çevirisiyle gir: ${tl(cheap)}`} disabled={s.cash < cheap} onPress={() => void act((g) => enterRegion(g, x.id, r, false))} />
              </>
            )}
          </Card>
        );
      })}
    </>
  );
}

export function DealsTab({ x }: { x: Site }) {
  const s = useGameState();
  const act = useGame((g) => g.act);
  const m = siteMonth(s, x);
  const opened = openRegions(x);
  const stars = STAR_IDS.filter((i) => opened.includes(STARS[i].region));
  return (
    <>
      <Section title="Yabancı reklam ajansı">
        <Card>
          <Row style={{ gap: 10 }}><Art name="olay-site_ajans" size={112} fallback="billboard" /><T style={{ flex: 1 }}>{x.agency ? `Reklamlarını ${AGENCIES[x.agency.id].name} yönetiyor. Anlaşmanın bitmesine ${Math.max(0, x.agency.until - s.day)} gün var.` : 'Bir ajansla bir yıllık anlaşma yap. Ücretini gelirden alır, peşin para istemez.'}</T></Row>
          {x.agency ? <ConfirmBtn label={`Erken ayrıl: ${tl(leaveFee(s, x))}`} confirm="On günlük gelir kadar ceza ödenir." onPress={() => void act((g) => signAgency(g, x.id, null))} /> : AGENCY_IDS.map((i) => {
            const A = AGENCIES[i];
            const open = x.users >= A.need;
            return (
              <View key={i} style={{ borderTopWidth: 1, borderTopColor: C.line, paddingTop: 10, gap: 6 }}>
                <Row style={{ justifyContent: 'space-between' }}><T v="label">{A.name}, {A.city}</T><T v="num" c={A.revenue >= 1 ? C.up : C.down}>gelir {A.revenue >= 1 ? '+' : '−'}{pct(Math.abs(A.revenue - 1), 0)}</T></Row>
                <T v="small">{A.note}{A.pain ? ` Memnuniyet ${A.pain} puan düşer.` : ''}</T>
                <Btn small kind="plain" label={open ? 'Anlaş' : `En az ${compact(A.need)} kullanıcı ister`} disabled={!open} onPress={() => void act((g) => signAgency(g, x.id, i))} />
              </View>
            );
          })}
        </Card>
      </Section>
      <Section title="Ünlülerle anlaşma" aside={`${STAR_DAYS} gün`}>
        {stars.length ? stars.map((i) => {
          const S = STARS[i];
          const here = x.world?.[S.region]?.star;
          const fee = starCost(s, x, i);
          return (
            <Card key={i}>
              <Row style={{ gap: 10 }}>
                <Art name={S.art} size={96} fallback="star" />
                <View style={{ flex: 1 }}><T v="title">{S.name}</T><T v="small">{S.job}, {REGIONS[S.region].name}</T><T v="small" c={C.ink}>Çekim gücü {S.pull >= 1.3 ? 'çok yüksek' : S.pull >= 1 ? 'yüksek' : 'orta'}, skandal riski {S.risk > 1 / 600 ? 'yüksek' : S.risk > 1 / 850 ? 'orta' : 'düşük'}</T></View>
              </Row>
              {!here && (x.world?.[S.region]?.reach ?? 0) > (x.world?.[S.region]?.native ? 80 : CHEAP_CAP * 0.8) ? <T v="small">{REGIONS[S.region].name} seni zaten tanıyor. Anlaşma reklam gelirini artırır ama yeni kitle az gelir.</T> : null}
              {here?.id === i ? <T v="label" c={C.up}>Sitenin yüzü. {Math.max(0, here.until - s.day)} gün kaldı.</T> : <Btn small label={here ? 'Bölgede başka bir anlaşma var' : `Anlaş: ${tl(fee)}`} disabled={!!here || s.cash < fee} onPress={() => void act((g) => signStar(g, x.id, i))} />}
            </Card>
          );
        }) : (
          <Card><Row style={{ gap: 10 }}><Art name="olay-site_grup" size={112} fallback="star" /><T style={{ flex: 1 }}>Ünlüler kendi ülkelerinde iş görür. Önce Dünya sekmesinden bir bölgeye gir; o bölgenin yıldızları burada belirir.</T></Row></Card>
        )}
      </Section>
      <Section title="Ücretli üyelik">
        <Card>
          <Toggle label="Plus üyelik" hint={x.users < PREMIUM_USERS ? `En az ${compact(PREMIUM_USERS)} kullanıcı ister` : x.premium ? `Ayda yaklaşık ${tl(m.members)} getiriyor` : 'Reklamsız sürüm sat; memnun kullanıcı öder'} value={!!x.premium} onChange={(v) => void act((g) => setPremium(g, x.id, v))} />
          <T v="small">Bazı özellikler paralı olunca memnuniyet 6 puan düşer. Site ne kadar beğenilirse o kadar çok üye olur.</T>
        </Card>
      </Section>
    </>
  );
}

/** Renk seçimi: kurulumda ve sonradan */
export function LookPicker({ value, colors, onChange }: { value: number; colors: readonly string[]; onChange: (i: number) => void }) {
  return (
    <Row style={{ gap: 6 }}>
      {colors.map((c, i) => (
        <Pressable key={c} accessibilityRole="radio" accessibilityLabel={`Renk ${i + 1}`} accessibilityState={{ checked: i === value }} onPress={() => onChange(i)} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: c, borderWidth: i === value ? 3 : 0, borderColor: C.sign, alignItems: 'center', justifyContent: 'center' }}>{i === value ? <Sym name="check" size={18} color="#fff" /> : null}</View>
        </Pressable>
      ))}
    </Row>
  );
}
