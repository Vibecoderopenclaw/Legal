import { StyleSheet, Text, View } from 'react-native';
import type { YearRow } from '../calc/projection';
import { gbpShort, useTheme } from './theme';

const HEIGHT = 140;

interface Props {
  rows: YearRow[];
  retirementAge: number;
  potAtRetirement: number;
  taxFreeCash: number;
}

/** Pot size by age: saving years then drawdown years. */
export function PotChart({ rows, retirementAge, potAtRetirement, taxFreeCash }: Props) {
  const t = useTheme();
  if (rows.length === 0) return null;
  const peak = Math.max(...rows.map((r) => r.pot), potAtRetirement, 1);
  const first = rows[0].age;
  const last = rows[rows.length - 1].age + 1;

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Chart of pension pot by age. It reaches about ${gbpShort(potAtRetirement)} at age ${retirementAge} and runs out at ${last}.`}
    >
      <Text style={[styles.peak, { color: t.muted }]}>
        {gbpShort(potAtRetirement)} at {retirementAge}
        {taxFreeCash > 0 ? `, then ${gbpShort(taxFreeCash)} taken as tax-free cash` : ''}
      </Text>
      <View style={[styles.bars, { borderBottomColor: t.line }]}>
        {rows.map((row) => (
          <View
            key={row.age}
            style={{
              flex: 1,
              height: Math.max(2, (row.pot / peak) * HEIGHT),
              backgroundColor: row.phase === 'saving' ? t.saving : t.retired,
              borderTopLeftRadius: 2,
              borderTopRightRadius: 2,
            }}
          />
        ))}
      </View>
      <View style={styles.axis}>
        <Text style={[styles.tick, { color: t.muted }]}>{first}</Text>
        <Text style={[styles.tick, { color: t.muted }]}>Retire at {retirementAge}</Text>
        <Text style={[styles.tick, { color: t.muted }]}>{last}</Text>
      </View>
      <View style={styles.legend}>
        <Legend color={t.saving} label="Saving" ink={t.muted} />
        <Legend color={t.retired} label="Drawing an income" ink={t.muted} />
      </View>
    </View>
  );
}

function Legend({ color, label, ink }: { color: string; label: string; ink: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <Text style={[styles.tick, { color: ink }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  peak: { fontSize: 13, marginBottom: 6 },
  bars: { height: HEIGHT, flexDirection: 'row', alignItems: 'flex-end', gap: 1, borderBottomWidth: 1 },
  axis: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  tick: { fontSize: 13 },
  legend: { flexDirection: 'row', gap: 16, marginTop: 10 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  swatch: { width: 10, height: 10, borderRadius: 2 },
});
