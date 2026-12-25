import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { compact, signedTl, tl } from '@/game/format';
import { LAUNCHES, LOOKS, nameIdeas, openRegions } from '@/game/global';
import { launchCost, openSite, siteMax, siteAdvice, siteCost, siteMonth, SITES, SITE_IDS } from '@/game/sites';
import type { SiteKind } from '@/game/types';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { Btn, Card, Row, Screen, Section, Sym, T } from '@/ui/kit';
import { Chips } from '@/ui/News';
import { SitePreview } from '@/ui/SitePreview';
import { LookPicker } from '@/ui/SiteWorld';
import { TopBar } from '@/ui/TopBar';
import { C, F, tone } from '@/ui/theme';

export default function Sites() {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const [open, setOpen] = useState<SiteKind | null>(null);
  const [name, setName] = useState('');
  const [look, setLook] = useState(0);
  const [launch, setLaunch] = useState(0);
  const free = SITE_IDS.filter((k) => !s.sites.some((x) => x.kind === k));
  return (
    <View style={{ flex: 1 }}>
      <TopBar back="İnternet siteleri" />
      <Screen>
        {s.sites.length ? (
          <Section title="Sitelerin">
            {s.sites.map((x) => {
              const m = siteMonth(s, x);
              const tip = siteAdvice(x);
              return (
                <Pressable key={x.id} accessibilityRole="button" onPress={() => router.push(`/site/${x.id}`)}>
                  <Card>
                    <Row style={{ gap: 12 }}>
                      <Art name={`varlik-site_${x.kind}`} size={64} fallback="web" />
                      <View style={{ flex: 1 }}><T v="label">{x.name}</T><T v="small">{compact(x.users)} kullanıcı{openRegions(x).length ? `, ${openRegions(x).length + 1} bölge` : ''}</T></View>
                      <View style={{ alignItems: 'flex-end' }}><T v="num" c={tone(m.profit)}>{signedTl(m.profit)}</T><T v="small">ayda</T></View>
                    </Row>
                    <T v="small" c={tip.bad ? C.down : C.ink}>{tip.text}</T>
                  </Card>
                </Pressable>
              );
            })}
          </Section>
        ) : <T>Site kurmak ucuz, kullanıcı tutmak zordur. Sunucuyu sen kiralar, ekibi sen büyütürsün; kitle arttıkça reklam geliri gelir.</T>}
        {free.length ? (
          <Section title="Yeni site kur">
            {free.map((k) => {
              const S = SITES[k];
              const cost = siteCost(s, k);
              const on = open === k;
              const total = launchCost(s, k, launch);
              return (
                <Card key={k} style={{ borderLeftWidth: 6, borderLeftColor: S.color }}>
                  <Pressable accessibilityRole="button" accessibilityState={{ expanded: on }} onPress={() => { setOpen(on ? null : k); setName(''); setLaunch(0); }}>
                    <Row style={{ gap: 12 }}>
                      <Art name={`varlik-site_${k}`} size={64} fallback="web" />
                      <View style={{ flex: 1 }}><T v="title">{S.name}</T><T v="small">{S.note}</T></View>
                      <View style={{ alignItems: 'flex-end' }}><T v="num">{tl(cost)}</T><Sym name={on ? 'chevron-up' : 'chevron-down'} color={C.muted} /></View>
                    </Row>
                  </Pressable>
                  {on ? (
                    <>
                      <Row style={{ gap: 10 }}><Art name="olay-site_kur" size={112} fallback="hammer-wrench" /><T style={{ flex: 1 }}>Adını, rengini ve açılışını seç. Sayfa sen seçtikçe aşağıda kuruluyor.</T></Row>
                      <SitePreview key={k} height={330} cpi={s.macro.cpi} news={s.news} x={{ kind: k, name: name.trim() || S.name, look, users: 1500 * LAUNCHES[launch].users, quality: 45, ads: 0, server: 0 }} />
                      <T v="label">Sitenin adı</T>
                      <TextInput accessibilityLabel="Sitenin adı" value={name} onChangeText={setName} maxLength={22} placeholder="Sitenin adı" placeholderTextColor={C.muted} style={{ height: 48, borderRadius: 8, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.soft, paddingHorizontal: 12, fontFamily: F.medium, fontSize: 16, color: C.ink }} />
                      <Chips items={nameIdeas(k).map((n) => ({ id: n, label: n }))} value={name} onChange={setName} />
                      <T v="label">Renk</T>
                      <LookPicker value={look} colors={LOOKS} onChange={setLook} />
                      <T v="label">Açılış</T>
                      {LAUNCHES.map((l, i) => (
                        <Pressable key={l.name} accessibilityRole="radio" accessibilityState={{ checked: i === launch }} onPress={() => setLaunch(i)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, paddingVertical: 8, borderRadius: 10, borderWidth: 1.5, borderColor: i === launch ? C.petrol : C.line, backgroundColor: i === launch ? C.soft : C.card, paddingHorizontal: 10 }}>
                          <Sym name={i === launch ? 'radiobox-marked' : 'radiobox-blank'} size={22} color={C.petrol} />
                          <View style={{ flex: 1 }}><T v="label">{l.name}</T><T v="small">{l.note}</T></View><T v="num">{l.cost ? `+${tl(cost * l.cost)}` : 'Bedava'}</T>
                        </Pressable>
                      ))}
                      <Btn icon="rocket-launch" label={s.cash >= total ? `Yayına al: ${tl(total)}` : `${tl(total - s.cash)} eksik`} disabled={s.cash < total} onPress={() => { if (act((g) => openSite(g, k, name, look, launch))) { setOpen(null); router.push(`/site/${k}-${s.day}?yeni=1`); } }} />
                      <T v="small">Kalıcı kitle sınırı: kendi hâlinde {compact(S.max).replace(/,0+(?= )/, '')}, bütün dünyaya açılınca {compact(siteMax(k, true)).replace(/,0+(?= )/, '')} kullanıcı. Gündem olduğun günler bunu geçici olarak aşabilirsin.</T>
                    </>
                  ) : null}
                </Card>
              );
            })}
          </Section>
        ) : null}
      </Screen>
    </View>
  );
}
