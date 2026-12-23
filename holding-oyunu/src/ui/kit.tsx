import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import * as Haptics from 'expo-haptics';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type StyleProp, type TextProps, type ViewStyle } from 'react-native';

import { num, tl } from '@/game/format';

import { C, F } from './theme';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];
export const Sym = ({ name, size = 20, color = C.ink }: { name: string; size?: number; color?: string }) => (
  <MaterialCommunityIcons name={name as IconName} size={size} color={color} />
);

const VARIANTS = StyleSheet.create({
  body: { fontFamily: F.body, fontSize: 15, lineHeight: 21, color: C.ink },
  small: { fontFamily: F.medium, fontSize: 13, lineHeight: 18, color: C.muted },
  label: { fontFamily: F.semi, fontSize: 15, lineHeight: 20, color: C.ink },
  title: { fontFamily: F.head, fontSize: 21, lineHeight: 25, color: C.ink },
  big: { fontFamily: F.bold, fontSize: 32, lineHeight: 36, color: C.ink, fontVariant: ['tabular-nums'] },
  num: { fontFamily: F.head, fontSize: 18, lineHeight: 22, color: C.ink, fontVariant: ['tabular-nums'] },
});
export function T({ v = 'body', c, style, ...rest }: TextProps & { v?: keyof typeof VARIANTS; c?: string }) {
  return <Text {...rest} style={[VARIANTS[v], c ? { color: c } : null, style]} />;
}

export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[st.card, style]}>{children}</View>;
export const Row = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => <View style={[st.row, style]}>{children}</View>;

export function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="title" accessibilityRole="header">{title}</T>
        {typeof aside === 'string' ? <T v="small">{aside}</T> : aside}
      </Row>
      {children}
    </View>
  );
}

export function Screen({ children }: { children: ReactNode }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={st.screen} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

const buzz = () => {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
};

interface BtnProps {
  label: string;
  onPress: () => void;
  icon?: string;
  kind?: 'main' | 'plain' | 'danger';
  disabled?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}
export function Btn({ label, onPress, icon, kind = 'main', disabled, small, style }: BtnProps) {
  const fg = kind === 'main' ? C.ink : kind === 'danger' ? C.down : C.petrol;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={() => {
        buzz();
        onPress();
      }}
      style={({ pressed }) => [
        st.btn,
        small && st.btnSmall,
        kind === 'main' ? { backgroundColor: C.sign } : { backgroundColor: C.card, borderColor: kind === 'danger' ? C.down : C.petrol, borderWidth: 1.5 },
        pressed && { transform: [{ translateY: 1 }], opacity: 0.85 },
        disabled && { opacity: 0.42 },
        style,
      ]}
    >
      {icon ? <Sym name={icon} size={small ? 16 : 20} color={fg} /> : null}
      <Text style={{ fontFamily: F.head, fontSize: small ? 16 : 18, color: fg, textAlign: 'center', flexShrink: 1 }}>{label}</Text>
    </Pressable>
  );
}

export function Meter({ label, value, color, mark, note }: { label: string; value: number; color: string; mark?: number; note?: string }) {
  return (
    <View style={{ flex: 1, gap: 4 }} accessible accessibilityLabel={`${label} ${Math.round(value)} / 100`}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="small">{label}</T>
        <T v="num" style={{ fontSize: 16 }}>{Math.round(value)}</T>
      </Row>
      <View style={st.track}>
        <View style={{ width: `${Math.max(2, Math.min(100, value))}%`, height: 8, borderRadius: 4, backgroundColor: color }} />
        {mark !== undefined ? <View style={[st.mark, { left: `${mark}%` }]} /> : null}
      </View>
      {note ? <T v="small" style={{ fontSize: 12, lineHeight: 15 }}>{note}</T> : null}
    </View>
  );
}

interface StepperProps {
  label: string;
  hint: string;
  value: string;
  canDown: boolean;
  canUp: boolean;
  onStep: (dir: -1 | 1) => void;
}
export function Stepper({ label, hint, value, canDown, canUp, onStep }: StepperProps) {
  const button = (dir: -1 | 1, on: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label} ${dir > 0 ? 'artır' : 'azalt'}`}
      disabled={!on}
      onPress={() => {
        buzz();
        onStep(dir);
      }}
      style={({ pressed }) => [st.step, pressed && { backgroundColor: C.line }, !on && { opacity: 0.35 }]}
    >
      <Sym name={dir > 0 ? 'plus' : 'minus'} size={20} color={C.petrol} />
    </Pressable>
  );
  return (
    <Row style={{ gap: 10 }}>
      <View style={{ flex: 1 }}>
        <T v="label">{label}</T>
        <T v="small">{hint}</T>
      </View>
      {button(-1, canDown)}
      <T v="num" style={{ width: 62, textAlign: 'center' }}>{value}</T>
      {button(1, canUp)}
    </Row>
  );
}

/** Tutar girişi: elle yaz ya da üst sınırın yüzdesini seç */
export function AmountPicker({ max, actions }: { max: number; actions: { label: string; kind?: BtnProps['kind']; onPress: (amount: number) => boolean }[] }) {
  const [amount, setAmount] = useState(0);
  const top = Math.max(0, Math.floor(max));
  return (
    <View style={{ gap: 10 }}>
      <Row style={st.input}>
        <T v="num" c={C.muted}>₺</T>
        <TextInput
          accessibilityLabel="Tutar"
          value={amount ? num(amount) : ''}
          onChangeText={(t) => setAmount(Number(t.replace(/\D/g, '').slice(0, 18)))}
          keyboardType="number-pad"
          placeholder="0"
          placeholderTextColor={C.muted}
          style={st.inputText}
        />
        {amount >= 1e6 ? <T v="small">{tl(amount)}</T> : null}
      </Row>
      <Row style={{ gap: 6 }}>
        {[0.1, 0.25, 0.5, 1].map((p) => (
          <Pressable key={p} accessibilityRole="button" onPress={() => setAmount(Math.floor(top * p))} style={({ pressed }) => [st.chip, pressed && { backgroundColor: C.line }]}>
            <T v="label" c={C.petrol}>{p === 1 ? 'Tümü' : `%${p * 100}`}</T>
          </Pressable>
        ))}
      </Row>
      <Row style={{ gap: 8 }}>
        {actions.map((a) => (
          <Btn key={a.label} label={a.label} kind={a.kind} disabled={amount < 1} style={{ flex: 1 }} onPress={() => { if (a.onPress(amount)) setAmount(0); }} />
        ))}
      </Row>
    </View>
  );
}

/** İki adımlı düğme: geri alınamaz işlemler için */
export function ConfirmBtn({ label, confirm, onPress, disabled }: { label: string; confirm: string; onPress: () => void; disabled?: boolean }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <Btn label={label} kind="danger" disabled={disabled} onPress={() => setAsking(true)} />;
  return (
    <View style={{ gap: 8 }}>
      <T>{confirm}</T>
      <Row style={{ gap: 8 }}>
        <Btn label="Vazgeç" kind="plain" style={{ flex: 1 }} onPress={() => setAsking(false)} />
        <Btn label="Evet, eminim" kind="danger" style={{ flex: 1 }} onPress={() => { setAsking(false); onPress(); }} />
      </Row>
    </View>
  );
}

const st = StyleSheet.create({
  screen: { padding: 14, gap: 20, paddingBottom: 40, width: '100%', maxWidth: 620, alignSelf: 'center' },
  card: { backgroundColor: C.card, borderRadius: 10, padding: 14, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center' },
  btn: { minHeight: 48, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  btnSmall: { minHeight: 44, paddingHorizontal: 10 },
  track: { height: 8, borderRadius: 4, backgroundColor: C.bg },
  mark: { position: 'absolute', top: -3, width: 2, height: 14, backgroundColor: C.ink },
  step: { width: 44, height: 44, borderRadius: 8, backgroundColor: C.soft, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  input: { borderWidth: 1.5, borderColor: C.line, borderRadius: 8, paddingHorizontal: 12, gap: 6, backgroundColor: C.soft },
  inputText: { flex: 1, minWidth: 0, height: 48, fontFamily: F.head, fontSize: 20, color: C.ink },
  chip: { flex: 1, minHeight: 44, borderRadius: 8, backgroundColor: C.soft, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
});
