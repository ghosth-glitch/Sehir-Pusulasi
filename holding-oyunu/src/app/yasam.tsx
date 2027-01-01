import { StyleSheet, View } from 'react-native';

import { buyLuxury, sellLuxury } from '@/game/engine';
import { num, tl } from '@/game/format';
import { LUXURIES, LUXURY_IDS, luxuryPrice, luxuryUpkeep, luxuryValue, prestige } from '@/game/people';
import { useGame, useGameState } from '@/store';
import { Art } from '@/ui/art';
import { Btn, Card, ConfirmBtn, Row, Screen, Section, T } from '@/ui/kit';
import { TopBar } from '@/ui/TopBar';
import { C } from '@/ui/theme';

export default function Lifestyle() {
  const s = useGameState();
  const act = useGame((x) => x.act);
  return (
    <View style={{ flex: 1 }}>
      <TopBar back="Yaşam tarzı" />
      <Screen>
        <Card>
          <Row style={{ justifyContent: 'space-between', gap: 8 }}>
            <View><T v="small">Satış değeri</T><T v="num" style={{ fontSize: 22 }}>{tl(luxuryValue(s))}</T></View>
            <View style={{ alignItems: 'flex-end' }}><T v="small">Aylık bakım</T><T v="num" style={{ fontSize: 22 }}>{tl(luxuryUpkeep(s))}</T></View>
          </Row>
          <T>Tanınmış patronun ürünü de tanınır: tüm şirketlerinde marka hedefi {prestige(s) > 0 ? `+${num(prestige(s), 1)} puan` : 'biraz yükselir'}. Yatırım değildir, satınca zarar edersin.</T>
        </Card>
        <Section title="Vitrin">
          {LUXURY_IDS.map((id) => {
            const x = LUXURIES[id];
            const price = luxuryPrice(s, id);
            const mine = s.luxuries[id] !== undefined;
            return (
              <Card key={id} style={mine ? st.mine : undefined}>
                <Row style={{ gap: 12 }}>
                  <Art name={`yasam-${id}`} size={72} fallback={x.icon} />
                  <View style={{ flex: 1 }}>
                    <T v="title">{x.name}</T>
                    <T v="small">{x.note}</T>
                    <T v="small">Bakım ayda {tl(price * x.upkeep)} · Marka +{num(x.prestige, 1)}</T>
                  </View>
                </Row>
                {mine
                  ? <ConfirmBtn label={`${tl(price * x.keep)} bedelle sat`} confirm={`${x.name} satılacak.`} onPress={() => act((g) => sellLuxury(g, id))} />
                  : <Btn label={s.cash >= price ? `${tl(price)} ile al` : tl(price)} disabled={s.cash < price} onPress={() => act((g) => buyLuxury(g, id))} />}
              </Card>
            );
          })}
        </Section>
      </Screen>
    </View>
  );
}

const st = StyleSheet.create({ mine: { borderWidth: 2, borderColor: C.sign } });
