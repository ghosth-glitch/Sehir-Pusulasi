import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { useRef, useState, type ComponentProps, type ComponentRef, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type GestureResponderEvent, type StyleProp, type TextProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { num, parseAmount, tidyAmount, tl } from '@/game/format';
import { buzz, play } from '@/sound';

import { Pop } from './fx/motion';
import { C, F, LIFT } from './theme';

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
      <Pop from={18} scale={1} style={{ gap: 20 }}>{children}</Pop>
    </ScrollView>
  );
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const SPRING = { stiffness: 520, damping: 16, mass: 0.7 };

/** Basınca içeri çöken, bırakınca yaylanan yüzey */
export function usePress(depth = 0.045) {
  const p = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: p.get() * 2 }, { scale: 1 - p.get() * depth }] }));
  return { style, onPressIn: () => p.set(withSpring(1, SPRING)), onPressOut: () => p.set(withSpring(0, SPRING)) };
}

const tap = () => {
  buzz();
  play('dokunus');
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
  const press = usePress();
  const fg = kind === 'main' ? C.ink : kind === 'danger' ? C.down : C.petrol;
  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      onPressIn={press.onPressIn}
      onPressOut={press.onPressOut}
      disabled={disabled}
      onPress={() => {
        tap();
        onPress();
      }}
      style={[
        st.btn,
        small && st.btnSmall,
        kind === 'main' ? st.btnMain : { backgroundColor: C.card, borderColor: kind === 'danger' ? C.down : C.petrol, borderWidth: 1.5, borderBottomWidth: 3 },
        disabled && { opacity: 0.42 },
        style,
        press.style,
      ]}
    >
      {icon ? <Sym name={icon} size={small ? 16 : 20} color={fg} /> : null}
      <Text style={{ fontFamily: F.head, fontSize: small ? 16 : 18, color: fg, textAlign: 'center', flexShrink: 1 }}>{label}</Text>
    </AnimatedPressable>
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
        tap();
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

const SCALES = ['bin', 'milyon', 'milyar'];
/** Elle sayı yazma kutusu: "1,5 milyon" da yazılabilir */
export function AmountField({ value, onChange, sign = '₺', label = 'Tutar', placeholder = 'Tutarı yaz', scales = true }: { value: string; onChange: (t: string) => void; sign?: string; label?: string; placeholder?: string; scales?: boolean }) {
  const amount = parseAmount(value);
  return (
    <View style={{ gap: 6 }}>
      <Row style={st.input}>
        <T v="num" c={C.muted}>{sign}</T>
        <TextInput
          accessibilityLabel={label}
          value={value}
          onChangeText={(t) => onChange(tidyAmount(t))}
          keyboardType="decimal-pad"
          placeholder={placeholder}
          placeholderTextColor={C.muted}
          style={st.inputText}
        />
        {value ? <T v="small" c={amount === null ? C.down : C.muted}>{amount === null ? 'Anlaşılmadı' : amount >= 1e6 ? withSign(sign, tl(amount).slice(1)) : ''}</T> : null}
      </Row>
      {scales && value && amount !== null && amount < 1000 ? (
        <Row style={{ gap: 6 }}>
          {SCALES.map((w) => (
            <Pressable key={w} accessibilityRole="button" accessibilityLabel={`${value} ${w}`} onPress={() => { tap(); onChange(`${value.replace(/,$/, '')} ${w}`); }} style={({ pressed }) => [st.chip, { minHeight: 44 }, pressed && { backgroundColor: C.line }]}>
              <T v="label" c={C.petrol}>{w}</T>
            </Pressable>
          ))}
        </Row>
      ) : null}
    </View>
  );
}
const withSign = (sign: string, x: string) => `${sign}${x}`;

/** Tutar girişi: elle yaz ya da üst sınırın yüzdesini seç. `note` yazılan tutara göre açıklama verir */
export function AmountPicker({ max, actions, sign = '₺', note }: { max: number; sign?: string; note?: (amount: number) => ReactNode; actions: { label: string; kind?: BtnProps['kind']; disabled?: boolean; onPress: (amount: number) => boolean }[] }) {
  const [text, setText] = useState('');
  const top = Math.max(0, Math.floor(max));
  const amount = Math.floor(parseAmount(text) ?? 0);
  return (
    <View style={{ gap: 10 }}>
      <AmountField value={text} onChange={setText} sign={sign} />
      <Row style={{ gap: 6 }}>
        {[0.1, 0.25, 0.5, 1].map((p) => (
          <Pressable key={p} accessibilityRole="button" onPress={() => { tap(); setText(top * p >= 1 ? num(Math.floor(top * p)) : ''); }} style={({ pressed }) => [st.chip, pressed && { backgroundColor: C.line }]}>
            <T v="label" c={C.petrol}>{p === 1 ? 'Tümü' : `%${p * 100}`}</T>
          </Pressable>
        ))}
      </Row>
      {note && amount >= 1 ? note(amount) : null}
      <Row style={{ gap: 8 }}>
        {actions.map((a) => (
          <Btn key={a.label} label={a.label} kind={a.kind} disabled={a.disabled || amount < 1} style={{ flex: 1 }} onPress={() => { if (a.onPress(amount)) setText(''); }} />
        ))}
      </Row>
    </View>
  );
}

/** İki adımlı düğme: geri alınamaz işlemler için */
export function ConfirmBtn({ label, confirm, onPress, disabled, kind = 'danger' }: { label: string; confirm: string; onPress: () => void; disabled?: boolean; kind?: 'plain' | 'danger' }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <Btn label={label} kind={kind} disabled={disabled} onPress={() => setAsking(true)} />;
  return (
    <View style={{ gap: 8 }}>
      <T>{confirm}</T>
      <Row style={{ gap: 8 }}>
        <Btn label="Vazgeç" kind="plain" style={{ flex: 1 }} onPress={() => setAsking(false)} />
        <Btn label="Evet, eminim" kind={kind === 'danger' ? 'danger' : 'main'} style={{ flex: 1 }} onPress={() => { setAsking(false); onPress(); }} />
      </Row>
    </View>
  );
}

const st = StyleSheet.create({
  screen: { padding: 14, paddingBottom: 40, width: '100%', maxWidth: 620, alignSelf: 'center' },
  card: { backgroundColor: C.card, borderRadius: 12, padding: 14, gap: 12, boxShadow: LIFT },
  row: { flexDirection: 'row', alignItems: 'center' },
  btn: { minHeight: 48, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  btnMain: { backgroundColor: C.sign, borderBottomWidth: 4, borderBottomColor: C.signEdge },
  btnSmall: { minHeight: 44, paddingHorizontal: 10 },
  track: { height: 8, borderRadius: 4, backgroundColor: C.bg },
  mark: { position: 'absolute', top: -3, width: 2, height: 14, backgroundColor: C.ink },
  step: { width: 44, height: 44, borderRadius: 8, backgroundColor: C.soft, borderWidth: 1, borderBottomWidth: 3, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  input: { borderWidth: 1.5, borderColor: C.line, borderRadius: 8, paddingHorizontal: 12, gap: 6, backgroundColor: C.soft },
  inputText: { flex: 1, minWidth: 0, height: 48, fontFamily: F.head, fontSize: 20, color: C.ink, outlineWidth: 0 },
  chip: { flex: 1, minHeight: 44, borderRadius: 8, backgroundColor: C.soft, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
});

/** Açık/kapalı satırı */
export function Toggle({ label, hint, value, onChange, icon }: { label: string; hint?: string; value: boolean; onChange: (v: boolean) => void; icon?: string }) {
  const x = useSharedValue(value ? 1 : 0);
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() * 22 }] }));
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}
      onPress={() => {
        x.set(withSpring(value ? 0 : 1, SPRING));
        onChange(!value);
        tap();
      }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 }}
    >
      {icon ? <Sym name={icon} size={24} color={C.petrol} /> : null}
      <View style={{ flex: 1 }}>
        <T v="label">{label}</T>
        {hint ? <T v="small">{hint}</T> : null}
      </View>
      <View style={{ width: 52, height: 30, borderRadius: 15, padding: 3, backgroundColor: value ? C.petrol : '#B4C2BD' }}>
        <Animated.View style={[{ width: 24, height: 24, borderRadius: 12, backgroundColor: value ? C.sign : '#fff', boxShadow: '0px 1px 3px rgba(0,0,0,0.3)' }, knob]} />
      </View>
    </Pressable>
  );
}

/** Kaydırmalı seviye ayarı: çubukta sürüklenir ya da dokunulur, uçtaki simgeler bir adım oynatır */
export function Slider({ label, value, max, onChange, onDone }: { label: string; value: number; max: number; onChange: (v: number) => void; onDone?: () => void }) {
  const track = useRef<ComponentRef<typeof View>>(null);
  const box = useRef({ x: 0, w: 1 });
  const at = (e: GestureResponderEvent) => {
    const v = Math.round(Math.min(1, Math.max(0, (e.nativeEvent.pageX - box.current.x) / box.current.w)) * max);
    if (v !== value) onChange(v);
  };
  const step = (d: number) => {
    const v = Math.min(max, Math.max(0, value + d));
    if (v !== value) onChange(v);
    onDone?.();
  };
  const part = `${(value / max) * 100}%` as const;
  return (
    <Row style={{ gap: 4, paddingLeft: 26 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}: kıs`} onPress={() => step(-1)} style={slide.end}><Sym name={value === 0 ? 'volume-off' : 'volume-low'} size={20} color={C.muted} /></Pressable>
      <View
        ref={track}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max, now: value }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => step(e.nativeEvent.actionName === 'increment' ? 1 : -1)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => {
          // Olay geri kullanılabildiği için konum ölçümden önce alınır
          const { pageX } = e.nativeEvent;
          track.current?.measureInWindow((x, _y, w) => {
            box.current = { x, w: Math.max(1, w) };
            const v = Math.round(Math.min(1, Math.max(0, (pageX - x) / Math.max(1, w))) * max);
            if (v !== value) onChange(v);
          });
        }}
        onResponderMove={at}
        onResponderRelease={() => onDone?.()}
        style={slide.hit}
      >
        <View pointerEvents="none" style={slide.track}><View style={[slide.fill, { width: part }]} /></View>
        <View pointerEvents="none" style={[slide.knob, { left: part }]} />
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}: aç`} onPress={() => step(1)} style={slide.end}><Sym name="volume-high" size={20} color={C.muted} /></Pressable>
      <T v="num" style={{ width: 44, textAlign: 'right', fontSize: 16 }}>%{Math.round((value / max) * 100)}</T>
    </Row>
  );
}
const slide = StyleSheet.create({
  end: { width: 36, height: 44, alignItems: 'center', justifyContent: 'center' },
  hit: { flex: 1, height: 44, justifyContent: 'center' },
  track: { height: 6, borderRadius: 3, backgroundColor: C.line, overflow: 'hidden' },
  fill: { height: 6, backgroundColor: C.petrol },
  knob: { position: 'absolute', top: 12, width: 20, height: 20, marginLeft: -10, borderRadius: 10, backgroundColor: C.sign, boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.3)' },
});
