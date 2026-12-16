/**
 * Ortak arayüz bileşenleri. Ekranlar yalnızca bu bileşenleri kullanır;
 * görsel kimlik değişikliği tek yerden yapılır.
 */
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, font, radius, shadow, spacing } from '../theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

// ---------------------------------------------------------------------------

export function Screen({
  children,
  scroll = true,
  padded = true,
  edges = ['bottom'],
  footer,
}: {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  edges?: ('top' | 'bottom')[];
  footer?: ReactNode;
}) {
  const inner = padded ? { padding: spacing.lg, gap: spacing.md } : undefined;
  return (
    <SafeAreaView style={styles.screen} edges={edges}>
      {scroll ? (
        <ScrollView contentContainerStyle={[inner, { paddingBottom: spacing.xxl * 2 }]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, inner]}>{children}</View>
      )}
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

export function H1({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.h1, style]} accessibilityRole="header">{children}</Text>;
}
export function H2({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.h2, style]} accessibilityRole="header">{children}</Text>;
}
export function H3({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.h3, style]}>{children}</Text>;
}
export function P({ children, muted, style }: { children: ReactNode; muted?: boolean; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.p, muted && { color: colors.textMuted }, style]}>{children}</Text>;
}
export function Small({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[styles.small, style]}>{children}</Text>;
}

// ---------------------------------------------------------------------------

export function Card({
  children,
  style,
  onPress,
  tone,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  tone?: { bg: string; fg?: string };
}) {
  const base = [styles.card, tone && { backgroundColor: tone.bg, borderColor: tone.fg ?? tone.bg }, style];
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [...base, pressed && { opacity: 0.85 }]} accessibilityRole="button">
        {children}
      </Pressable>
    );
  }
  return <View style={base}>{children}</View>;
}

export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
      <View style={styles.row}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <View style={{ flex: 1 }} />
        {action}
      </View>
      {children}
    </View>
  );
}

export function Row({ children, style, gap = spacing.sm }: { children: ReactNode; style?: StyleProp<ViewStyle>; gap?: number }) {
  return <View style={[styles.row, { gap }, style]}>{children}</View>;
}

// ---------------------------------------------------------------------------

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'success';

export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  loading,
  size = 'md',
  style,
}: {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  size?: 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
}) {
  const v = buttonVariants[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.button,
        size === 'lg' && styles.buttonLg,
        { backgroundColor: v.bg, borderColor: v.border },
        (disabled || loading) && { opacity: 0.5 },
        pressed && { opacity: 0.8 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={size === 'lg' ? 24 : 18} color={v.fg} /> : null}
          <Text style={[styles.buttonText, size === 'lg' && { fontSize: 18 }, { color: v.fg }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const buttonVariants: Record<ButtonVariant, { bg: string; fg: string; border: string }> = {
  primary: { bg: colors.primary, fg: colors.white, border: colors.primary },
  secondary: { bg: colors.white, fg: colors.primary, border: colors.primary },
  danger: { bg: colors.red, fg: colors.white, border: colors.red },
  success: { bg: colors.green, fg: colors.white, border: colors.green },
  ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
};

// ---------------------------------------------------------------------------

export function ListItem({
  title,
  subtitle,
  icon,
  iconColor = colors.primary,
  iconBg = colors.primarySoft,
  right,
  onPress,
  chevron = !!onPress,
}: {
  title: string;
  subtitle?: string;
  icon?: IconName;
  iconColor?: string;
  iconBg?: string;
  right?: ReactNode;
  onPress?: () => void;
  chevron?: boolean;
}) {
  return (
    <Card onPress={onPress} style={{ paddingVertical: spacing.md }}>
      <Row gap={spacing.md}>
        {icon ? (
          <View style={[styles.iconBubble, { backgroundColor: iconBg }]}>
            <Ionicons name={icon} size={22} color={iconColor} />
          </View>
        ) : null}
        <View style={{ flex: 1 }}>
          <Text style={styles.itemTitle}>{title}</Text>
          {subtitle ? <Text style={styles.small}>{subtitle}</Text> : null}
        </View>
        {right}
        {chevron ? <Ionicons name="chevron-forward" size={18} color={colors.textMuted} /> : null}
      </Row>
    </Card>
  );
}

export function Badge({ label, color = colors.primary, bg = colors.primarySoft }: { label: string; color?: string; bg?: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

export function Chip({ label, selected, onPress, icon }: { label: string; selected?: boolean; onPress?: () => void; icon?: IconName }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: !!selected }}
      style={[styles.chip, selected && { backgroundColor: colors.primary, borderColor: colors.primary }]}
    >
      {icon ? <Ionicons name={icon} size={14} color={selected ? colors.white : colors.primary} /> : null}
      <Text style={[styles.chipText, selected && { color: colors.white }]}>{label}</Text>
    </Pressable>
  );
}

export function ChipGroup<T extends string>({
  options,
  value,
  onChange,
  multi,
}: {
  options: { value: T; label: string }[];
  value: T | T[] | undefined;
  onChange: (v: T | T[]) => void;
  multi?: boolean;
}) {
  const selected = Array.isArray(value) ? value : value ? [value] : [];
  return (
    <View style={styles.wrap}>
      {options.map((o) => (
        <Chip
          key={o.value}
          label={o.label}
          selected={selected.includes(o.value)}
          onPress={() => {
            if (multi) {
              onChange(selected.includes(o.value) ? selected.filter((x) => x !== o.value) : [...selected, o.value]);
            } else onChange(o.value);
          }}
        />
      ))}
    </View>
  );
}

export function Field({
  label,
  hint,
  error,
  style,
  flex,
  ...props
}: TextInputProps & { label: string; hint?: string; error?: string; /** Row içinde eşit genişlik */ flex?: boolean }) {
  return (
    <View style={[{ gap: 4 }, flex && { flex: 1, minWidth: 0 }]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.textMuted}
        style={[styles.input, props.multiline && { minHeight: 80, textAlignVertical: 'top' }, error && { borderColor: colors.red }, style]}
        {...props}
      />
      {error ? <Text style={[styles.small, { color: colors.red }]}>{error}</Text> : hint ? <Text style={styles.small}>{hint}</Text> : null}
    </View>
  );
}

export function Toggle({ label, value, onChange, description }: { label: string; value: boolean; onChange: (v: boolean) => void; description?: string }) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      style={[styles.toggle, value && { borderColor: colors.primary, backgroundColor: colors.primarySoft }]}
    >
      <Ionicons name={value ? 'checkbox' : 'square-outline'} size={24} color={value ? colors.primary : colors.textMuted} />
      <View style={{ flex: 1 }}>
        <Text style={styles.itemTitle}>{label}</Text>
        {description ? <Text style={styles.small}>{description}</Text> : null}
      </View>
    </Pressable>
  );
}

export function Stepper({ label, value, onChange, step = 1, min = 0, max = 999, unit }: {
  label: string;
  value: number | undefined;
  onChange: (v: number) => void;
  step?: number;
  min?: number;
  max?: number;
  unit?: string;
}) {
  const v = value ?? min;
  const clamp = (n: number) => Math.round(Math.min(max, Math.max(min, n)) * 10) / 10;
  return (
    <View style={styles.stepper}>
      <Text style={[styles.itemTitle, { flex: 1 }]}>{label}</Text>
      <Pressable accessibilityLabel={`${label} azalt`} onPress={() => onChange(clamp(v - step))} style={styles.stepBtn}>
        <Ionicons name="remove" size={20} color={colors.primary} />
      </Pressable>
      <Text style={styles.stepValue}>
        {value === undefined ? '—' : v}
        {unit ? <Text style={styles.small}> {unit}</Text> : null}
      </Text>
      <Pressable accessibilityLabel={`${label} artır`} onPress={() => onChange(clamp(value === undefined ? v : v + step))} style={styles.stepBtn}>
        <Ionicons name="add" size={20} color={colors.primary} />
      </Pressable>
    </View>
  );
}

export function EmptyState({ icon, title, text, action }: { icon: IconName; title: string; text?: string; action?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <Ionicons name={icon} size={44} color={colors.accent} />
      <Text style={[styles.h3, { textAlign: 'center' }]}>{title}</Text>
      {text ? <Text style={[styles.small, { textAlign: 'center' }]}>{text}</Text> : null}
      {action}
    </View>
  );
}

export function Callout({ tone = 'info', title, children, icon }: { tone?: 'info' | 'warn' | 'danger' | 'success'; title?: string; children: ReactNode; icon?: IconName }) {
  const t = {
    info: { bg: colors.blueSoft, fg: colors.blue, i: 'information-circle' as IconName },
    warn: { bg: colors.yellowSoft, fg: colors.yellow, i: 'warning' as IconName },
    danger: { bg: colors.redSoft, fg: colors.red, i: 'alert-circle' as IconName },
    success: { bg: colors.greenSoft, fg: colors.green, i: 'checkmark-circle' as IconName },
  }[tone];
  return (
    <View style={[styles.callout, { backgroundColor: t.bg, borderLeftColor: t.fg }]}>
      <Ionicons name={icon ?? t.i} size={20} color={t.fg} />
      <View style={{ flex: 1, gap: 2 }}>
        {title ? <Text style={[styles.itemTitle, { color: t.fg }]}>{title}</Text> : null}
        {typeof children === 'string' ? <Text style={styles.p}>{children}</Text> : children}
      </View>
    </View>
  );
}

export function ProgressBar({ value, color = colors.primary }: { value: number; color?: string }) {
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${Math.max(0, Math.min(1, value)) * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

export function Stat({ label, value, tone }: { label: string; value: string | number; tone?: string }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, tone ? { color: tone } : null]}>{value}</Text>
      <Text style={styles.small}>{label}</Text>
    </View>
  );
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: colors.border, marginVertical: spacing.sm }} />;
}

// ---------------------------------------------------------------------------

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  footer: { padding: spacing.lg, borderTopWidth: 1, borderColor: colors.border, backgroundColor: colors.card },
  h1: { fontSize: font.h1, fontWeight: '800', color: colors.text },
  h2: { fontSize: font.h2, fontWeight: '700', color: colors.text },
  h3: { fontSize: font.h3, fontWeight: '700', color: colors.text },
  p: { fontSize: font.body, color: colors.text, lineHeight: 22 },
  small: { fontSize: font.small, color: colors.textMuted, lineHeight: 18 },
  label: { fontSize: font.small, fontWeight: '600', color: colors.text },
  sectionTitle: { fontSize: font.small, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 0.6 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
    ...shadow,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: 12,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1.5,
    minHeight: 48,
  },
  buttonLg: { minHeight: 60, borderRadius: radius.lg },
  buttonText: { fontSize: 16, fontWeight: '700' },
  iconBubble: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  itemTitle: { fontSize: font.body, fontWeight: '600', color: colors.text },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill, alignSelf: 'flex-start' },
  badgeText: { fontSize: 12, fontWeight: '700' },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  chipText: { fontSize: 14, color: colors.text, fontWeight: '600' },
  input: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: font.body,
    color: colors.text,
    backgroundColor: colors.card,
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  stepBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  stepValue: { minWidth: 64, textAlign: 'center', fontSize: 20, fontWeight: '700', color: colors.text },
  empty: { alignItems: 'center', gap: spacing.sm, padding: spacing.xl },
  callout: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderLeftWidth: 4 },
  progressTrack: { height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4 },
  stat: { flex: 1, alignItems: 'center', gap: 2, padding: spacing.sm },
  statValue: { fontSize: 22, fontWeight: '800', color: colors.text },
});
