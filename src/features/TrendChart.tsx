import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/core/theme';

/**
 * Bağımlılıksız basit çubuk grafik (son N gün ortalaması).
 * Referans çizgisi (ör. olağan satürasyon) ile karşılaştırma gösterir.
 */
export function TrendChart({
  data,
  reference,
  min,
  max,
  color = colors.primary,
  unit = '',
}: {
  data: { label: string; value?: number }[];
  reference?: number;
  min: number;
  max: number;
  color?: string;
  unit?: string;
}) {
  const H = 110;
  const scale = (v: number) => ((Math.min(max, Math.max(min, v)) - min) / (max - min)) * H;
  return (
    <View>
      <View style={[styles.chart, { height: H }]}>
        {reference !== undefined ? (
          <View style={[styles.ref, { bottom: scale(reference) }]}>
            <Text style={styles.refText}>
              olağan {reference}
              {unit}
            </Text>
          </View>
        ) : null}
        {data.map((d, i) => (
          <View key={i} style={styles.col}>
            {d.value !== undefined ? (
              <>
                <Text style={styles.val}>{Math.round(d.value * 10) / 10}</Text>
                <View style={[styles.bar, { height: Math.max(4, scale(d.value)), backgroundColor: color }]} />
              </>
            ) : (
              <View style={[styles.bar, { height: 4, backgroundColor: colors.border }]} />
            )}
          </View>
        ))}
      </View>
      <View style={styles.labels}>
        {data.map((d, i) => (
          <Text key={i} style={styles.label}>
            {d.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 6, marginTop: 16 },
  col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: '70%', borderTopLeftRadius: 4, borderTopRightRadius: 4, opacity: 0.85 },
  val: { fontSize: 10, color: colors.textMuted, marginBottom: 2 },
  ref: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderStyle: 'dashed', borderColor: colors.red },
  refText: { position: 'absolute', right: 0, top: -14, fontSize: 10, color: colors.red },
  labels: { flexDirection: 'row', gap: 6, marginTop: 4 },
  label: { flex: 1, textAlign: 'center', fontSize: 10, color: colors.textMuted },
});
