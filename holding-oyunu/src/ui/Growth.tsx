import { View } from 'react-native';

import { SECTORS, STAGES } from '@/game/data';
import { learned, loyalty, stageUpCost } from '@/game/firm';
import { tl } from '@/game/format';
import type { Firm, GameState } from '@/game/types';
import { Row, Sym, T } from './kit';
import { C } from './theme';

/** Sıradaki aşamaya ne kadar kaldığını tek çubukta gösterir. `profit`: beklenen aylık kâr */
export function GrowthBar({ s, f, profit }: { s: GameState; f: Firm; profit: number }) {
  const next = STAGES[f.stage + 1];
  if (!next) return null;
  const cost = stageUpCost(f, s.macro.cpi);
  const left = cost - s.cash;
  const quality = f.quality >= next.minQuality;
  const months = Math.ceil(left / Math.max(1, profit * 0.75));
  const note = left > 0
    ? `${tl(left)} kaldı${profit > 0 && months <= 60 ? `, bu kârla yaklaşık ${months} ay` : ''}`
    : quality ? 'Büyümeye hazır' : `Para hazır; kalite ${next.minQuality} olmalı, şu an ${Math.floor(f.quality)}`;
  const share = Math.max(0, Math.min(1, s.cash / cost));
  return (
    <View style={{ gap: 5 }} accessible accessibilityLabel={`Sıradaki aşama ${SECTORS[f.sector].stages[f.stage + 1]}, yüzde ${Math.floor(share * 100)}. ${note}`}>
      <Row style={{ justifyContent: 'space-between', gap: 8 }}>
        <Row style={{ gap: 6, flexShrink: 1 }}>
          <Sym name="stairs-up" size={17} color={C.petrol} />
          <T v="label" numberOfLines={1} style={{ flexShrink: 1 }}>{SECTORS[f.sector].stages[f.stage + 1]}</T>
        </Row>
        <T v="num" style={{ fontSize: 16 }}>%{Math.floor(share * 100)}</T>
      </Row>
      <View style={{ height: 8, borderRadius: 4, backgroundColor: C.line, overflow: 'hidden' }}>
        <View style={{ height: 8, borderRadius: 4, width: `${Math.max(2, share * 100)}%`, backgroundColor: share >= 1 && quality ? C.up : C.sign }} />
      </View>
      <T v="small">{note}</T>
    </View>
  );
}

/** Zamanla kendiliğinden biriken iki güç */
export function Habit({ s, f }: { s: GameState; f: Firm }) {
  return (
    <Row style={{ gap: 6 }}>
      <Sym name="account-heart" size={17} color={C.petrol} />
      <T v="small" style={{ flex: 1 }}>Sadık müşteriler satışa %{Math.round(loyalty(f, s.day) * 100)}, ustalaşan ekip kapasiteye %{Math.round(learned(f, s.day) * 100)} katıyor. {f.stage < 2 ? 'İkisi de her ay artar.' : 'Tesis büyüdükçe payları küçülür.'}</T>
    </Row>
  );
}
