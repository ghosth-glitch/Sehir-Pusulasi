import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';

import { compact, num, signedTl, tl } from '@/game/format';
import { openSite, siteAdvice, siteCost, siteMonth, SITES, SITE_IDS } from '@/game/sites';
import type { SiteKind } from '@/game/types';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { Btn, Card, Row, Screen, Section, Sym, T } from '@/ui/kit';
import { TopBar } from '@/ui/TopBar';
import { C, F, tone } from '@/ui/theme';

export default function Sites() {
  const s = useGameState();
  const act = useGame((x) => x.act);
  const [open, setOpen] = useState<SiteKind | null>(null);
  const [name, setName] = useState('');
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
                      <View style={{ flex: 1 }}><T v="label">{x.name}</T><T v="small">{compact(x.users)} kullanıcı</T></View>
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
              return (
                <Card key={k} style={{ borderLeftWidth: 6, borderLeftColor: S.color }}>
                  <Pressable accessibilityRole="button" accessibilityState={{ expanded: on }} onPress={() => { setOpen(on ? null : k); setName(''); }}>
                    <Row style={{ gap: 12 }}>
                      <Art name={`varlik-site_${k}`} size={64} fallback="web" />
                      <View style={{ flex: 1 }}><T v="title">{S.name}</T><T v="small">{S.note}</T></View>
                      <View style={{ alignItems: 'flex-end' }}><T v="num">{tl(cost)}</T><Sym name={on ? 'chevron-up' : 'chevron-down'} color={C.muted} /></View>
                    </Row>
                  </Pressable>
                  {on ? (
                    <>
                      <TextInput accessibilityLabel="Sitenin adı" value={name} onChangeText={setName} maxLength={22} placeholder="Sitenin adı" placeholderTextColor={C.muted} style={{ height: 48, borderRadius: 8, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.soft, paddingHorizontal: 12, fontFamily: F.medium, fontSize: 16, color: C.ink }} />
                      <Btn label={s.cash >= cost ? `${tl(cost)} ile yayına al` : `${tl(cost - s.cash)} eksik`} disabled={s.cash < cost} onPress={() => { if (act((g) => openSite(g, k, name))) setOpen(null); }} />
                      <T v="small">En çok {num(S.max / 1e6)} milyon kullanıcıya ulaşabilir.</T>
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
