import { useEffect } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CHOICES } from '@/game/choices';
import { answerChoice } from '@/game/engine';
import { date, tl, usdLong } from '@/game/format';
import { useGame } from '@/store';

import { Art } from './art';
import { Pop } from './fx/motion';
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
    <View pointerEvents="box-none" style={[st.toastWrap, { bottom: bottom + 84 }]}>
      <Pop key={toast.id} from={40} style={st.toastPop}>
        <Pressable onPress={clear} accessibilityLiveRegion="polite" style={[st.toast, { backgroundColor: toast.bad ? C.down : C.ink }]}>
          <Sym name={toast.bad ? 'alert-circle' : 'check-circle'} size={22} color={toast.bad ? '#fff' : C.sign} />
          <T v="label" c="#fff" style={{ flex: 1 }}>{toast.text}</T>
        </Pressable>
      </Pop>
    </View>
  );
}

/** Oyunu durduran karar kartı */
export function ChoiceModal() {
  const pending = useGame((s) => s.game?.pending ?? null);
  const firms = useGame((s) => s.game?.firms);
  const cash = useGame((s) => s.game?.cash ?? 0);
  const act = useGame((s) => s.act);
  const s = useGame((x) => x.game) ?? undefined;
  const c = CHOICES.find((x) => x.id === pending?.id);
  const f = firms?.find((x) => x.id === pending?.firmId) ?? firms?.[0];
  if (!pending || !c || !f) return null;
  return (
    <Modal transparent animationType="fade" onRequestClose={() => {}}>
      <View style={st.shade}>
        <Pop from={70} scale={0.9} style={st.sheet}>
          <ScrollView bounces={false}>
            <View style={st.stage}>
              <Pop from={0} scale={0.6} delay={120}><Art name={c.art ?? `olay-${c.id}`} fallback={c.icon} size={196} /></Pop>
            </View>
            <View style={{ padding: 18, gap: 12 }}>
              <T v="title" style={{ fontSize: 25, lineHeight: 29 }}>{c.title(f, s)}</T>
              <T>{c.body(pending.amount, f, s)}</T>
              {pending.ref === undefined ? <T v="small" c={cash < pending.amount ? C.down : undefined}>
                Kasada {tl(cash)}.{cash < pending.amount ? ' Bu tutarı karşılamıyor; öderseniz kasa eksiye düşer.' : ''}
              </T> : null}
              <View style={{ gap: 8 }}>
                {c.options.map((o, i) => <Btn key={o.label} kind="plain" label={o.label} onPress={() => act((g) => answerChoice(g, i))} />)}
              </View>
            </View>
          </ScrollView>
        </Pop>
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
        <Pop from={70} scale={0.9} style={st.sheet}>
          <View style={[st.stage, { backgroundColor: '#F0D3CC', borderBottomColor: C.down }]}><Art name="iflas" fallback="bank-off" size={196} /></View>
          <View style={{ padding: 18, gap: 12 }}>
            <Row><T v="title" style={{ flex: 1, fontSize: 25, lineHeight: 29 }}>{game.holdingName} iflas etti</T></Row>
            <T>{date(game.day)} itibarıyla alacaklılar kapıya kilit vurdu. Son beş yılda en yüksek servetiniz {usdLong(peak)} oldu.</T>
            <T v="small">Bir dahaki sefere: borcu gelire göre tutun, kriz dönemine nakitle girin.</T>
            <Btn label="Yeniden başla" icon="restart" onPress={reset} />
          </View>
        </Pop>
      </View>
    </Modal>
  );
}

const st = StyleSheet.create({
  toastWrap: { position: 'absolute', left: 14, right: 14, alignItems: 'center' },
  toastPop: { width: '100%', maxWidth: 560 },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 10, padding: 14, boxShadow: '0px 8px 22px rgba(4, 26, 24, 0.32)' },
  shade: { flex: 1, backgroundColor: 'rgba(6, 28, 26, 0.78)', alignItems: 'center', justifyContent: 'center', padding: 18 },
  sheet: { width: '100%', maxWidth: 440, maxHeight: '92%', backgroundColor: C.card, borderRadius: 16, overflow: 'hidden', boxShadow: '0px 20px 50px rgba(0, 0, 0, 0.45)' },
  stage: { height: 184, overflow: 'hidden', backgroundColor: '#E6F0EC', alignItems: 'center', justifyContent: 'center', borderBottomWidth: 5, borderBottomColor: C.sign },
});
