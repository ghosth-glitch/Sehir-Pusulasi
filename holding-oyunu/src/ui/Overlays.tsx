import { useEffect } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CHOICES } from '@/game/choices';
import { answerChoice } from '@/game/engine';
import { date, usdLong } from '@/game/format';
import { useGame } from '@/store';

import { Btn, Row, Sym, T } from './kit';
import { C } from './theme';

export function Toast() {
  const toast = useGame((s) => s.toast);
  const clear = useGame((s) => s.clearToast);
  const { bottom } = useSafeAreaInsets();
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clear, 2600);
    return () => clearTimeout(t);
  }, [toast, clear]);
  if (!toast) return null;
  return (
    <Pressable onPress={clear} accessibilityLiveRegion="polite" style={[st.toast, { bottom: bottom + 78, backgroundColor: toast.bad ? C.down : C.ink }]}>
      <T v="label" c="#fff">{toast.text}</T>
    </Pressable>
  );
}

/** Oyunu durduran karar kartı */
export function ChoiceModal() {
  const pending = useGame((s) => s.game?.pending ?? null);
  const firms = useGame((s) => s.game?.firms);
  const cash = useGame((s) => s.game?.cash ?? 0);
  const act = useGame((s) => s.act);
  const c = CHOICES.find((x) => x.id === pending?.id);
  const f = firms?.find((x) => x.id === pending?.firmId) ?? firms?.[0];
  if (!pending || !c || !f) return null;
  return (
    <Modal transparent animationType="fade" onRequestClose={() => {}}>
      <View style={st.shade}>
        <View style={st.sheet}>
          <Row style={{ gap: 10 }}>
            <View style={st.badge}><Sym name={c.icon} size={24} /></View>
            <T v="title" style={{ flex: 1 }}>{c.title(f)}</T>
          </Row>
          <T>{c.body(pending.amount, f)}</T>
          {cash < pending.amount ? <T v="small" c={C.down}>Kasadaki nakit bu tutarı karşılamıyor; ödeme yaparsanız kasa eksiye düşer.</T> : null}
          <View style={{ gap: 8 }}>
            {c.options.map((o, i) => <Btn key={o.label} kind="plain" label={o.label} onPress={() => act((s) => answerChoice(s, i))} />)}
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function BankruptModal() {
  const bankrupt = useGame((s) => s.game?.bankrupt ?? false);
  const game = useGame((s) => s.game);
  const reset = useGame((s) => s.reset);
  if (!bankrupt || !game) return null;
  const peak = Math.max(0, ...game.ledger.map((m) => m.netWorth / game.macro.fx));
  return (
    <Modal transparent animationType="fade" onRequestClose={() => {}}>
      <View style={st.shade}>
        <View style={st.sheet}>
          <Row style={{ gap: 10 }}>
            <View style={[st.badge, { backgroundColor: C.down }]}><Sym name="bank-off" size={24} color="#fff" /></View>
            <T v="title" style={{ flex: 1 }}>{game.holdingName} iflas etti</T>
          </Row>
          <T>{date(game.day)} itibarıyla alacaklılar kapıya kilit vurdu. Son beş yılda en yüksek servetiniz {usdLong(peak)} oldu.</T>
          <T v="small">Bir dahaki sefere: borcu gelire göre tutun, kriz dönemine nakitle girin.</T>
          <Btn label="Yeniden başla" icon="restart" onPress={reset} />
        </View>
      </View>
    </Modal>
  );
}

const st = StyleSheet.create({
  toast: { position: 'absolute', left: 14, right: 14, maxWidth: 560, alignSelf: 'center', borderRadius: 8, padding: 14 },
  shade: { flex: 1, backgroundColor: 'rgba(8,28,26,0.72)', alignItems: 'center', justifyContent: 'center', padding: 18 },
  sheet: { width: '100%', maxWidth: 460, backgroundColor: C.card, borderRadius: 12, padding: 18, gap: 14 },
  badge: { width: 44, height: 44, borderRadius: 8, backgroundColor: C.sign, alignItems: 'center', justifyContent: 'center' },
});
