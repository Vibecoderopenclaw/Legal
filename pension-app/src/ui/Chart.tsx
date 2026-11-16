import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { G, Line, Path, Text as SvgText } from 'react-native-svg';
import { gbp } from '../model/model';
import { C } from './kit';

export interface Series {
  key: string;
  name: string;
  stroke: string;
  /** Give a fill to draw an area; leave it out for a line. */
  fill?: string;
  /** Stack this area on top of the previous stacked ones. */
  stack?: boolean;
  dashed?: boolean;
  width?: number;
}

interface Props {
  data: any[];
  series: Series[];
  height?: number;
  /** Hold each value flat until the next age, for yearly amounts. */
  step?: boolean;
  /** Vertical markers. `row` stacks labels so two close together don't collide. */
  refs?: { x: number; label?: string; color: string; side?: 'left' | 'right'; row?: number }[];
  yFmt?: (v: number) => string;
  tipFmt?: (v: number) => string;
}

const PAD = { top: 14, right: 14, bottom: 22, left: 46 };

export const poundsK = (v: number) => (v >= 1000 ? `£${Math.round(v / 1000)}k` : `£${Math.round(v)}`);
export const poundsK1 = (v: number) => (v >= 1000 ? `£${(v / 1000).toFixed(1)}k` : `£${Math.round(v)}`);

function niceMax(v: number): number {
  if (v <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const f = v / pow;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 4 ? 4 : f <= 5 ? 5 : f <= 8 ? 8 : 10) * pow;
}

/** Area and line chart against age. Tap it to read the values for a year. */
export function Chart({ data, series: allSeries, height = 230, step, refs = [], yFmt = poundsK, tipFmt = gbp }: Props) {
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const n = data.length;
  const ready = width > 0 && n > 0;
  const plotW = Math.max(1, width - PAD.left - PAD.right);
  const plotH = height - PAD.top - PAD.bottom;
  const minAge = n ? data[0].age : 0;
  const maxAge = n ? data[n - 1].age + (step ? 1 : 0) : 1;
  const span = Math.max(1, maxAge - minAge);
  const val = (row: any, key: string) => Math.max(0, Number(row[key]) || 0);
  // a source that pays nothing all the way through would only draw a stray line
  const series = allSeries.filter((s) => data.some((row) => val(row, s.key) > 0.5));

  // running totals for the stacked series
  const tops: Record<string, number[]> = {};
  const bases: Record<string, number[]> = {};
  const running = data.map(() => 0);
  series.forEach((s) => {
    if (s.fill && s.stack) {
      bases[s.key] = [...running];
      data.forEach((row, i) => (running[i] += val(row, s.key)));
      tops[s.key] = [...running];
    } else {
      bases[s.key] = data.map(() => 0);
      tops[s.key] = data.map((row) => val(row, s.key));
    }
  });
  const yMax = niceMax(Math.max(1, ...series.flatMap((s) => tops[s.key])));

  const X = (age: number) => PAD.left + ((age - minAge) / span) * plotW;
  const Y = (v: number) => PAD.top + plotH - (v / yMax) * plotH;

  const trace = (values: number[], reverse = false) => {
    const pts: string[] = [];
    const idx = values.map((_, i) => i);
    if (reverse) idx.reverse();
    idx.forEach((i) => {
      const y = Y(values[i]).toFixed(1);
      const x0 = X(data[i].age).toFixed(1);
      if (!step) pts.push(`${x0},${y}`);
      else {
        const x1 = X(data[i].age + 1).toFixed(1);
        pts.push(reverse ? `${x1},${y}` : `${x0},${y}`, reverse ? `${x0},${y}` : `${x1},${y}`);
      }
    });
    return pts;
  };

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * yMax);
  const every = span > 40 ? 10 : span > 14 ? 5 : span > 6 ? 2 : 1;
  const xTicks: number[] = [];
  for (let a = Math.ceil(minAge / every) * every; a <= maxAge; a += every) xTicks.push(a);

  const pickedRow = picked != null && picked < n ? data[picked] : null;

  return (
    <View>
      <Pressable
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        onPress={(e) => {
          if (!ready) return;
          const age = minAge + ((e.nativeEvent.locationX - PAD.left) / plotW) * span;
          const i = Math.min(n - 1, Math.max(0, step ? Math.floor(age - minAge) : Math.round(age - minAge)));
          setPicked(i === picked ? null : i);
        }}
        accessibilityRole="image"
        accessibilityLabel={`Chart of ${allSeries.map((s) => s.name).join(', ')} by age, from ${minAge} to ${maxAge}. Tap to read a year.`}
        style={{ height }}
      >
        {ready ? (
          <Svg width={width} height={height}>
            {yTicks.map((t) => (
              <G key={t}>
                <Line x1={PAD.left} x2={width - PAD.right} y1={Y(t)} y2={Y(t)} stroke="#e6ecea" strokeWidth={1} />
                <SvgText x={PAD.left - 6} y={Y(t) + 4} fontSize={11} fill={C.soft} textAnchor="end">
                  {yFmt(t)}
                </SvgText>
              </G>
            ))}
            {series.map((s) =>
              s.fill ? (
                <Path key={`f-${s.key}`} d={`M${[...trace(tops[s.key]), ...trace(bases[s.key], true)].join('L')}Z`} fill={s.fill} />
              ) : null,
            )}
            {series.map((s) => (
              <Path
                key={`l-${s.key}`}
                d={`M${trace(tops[s.key]).join('L')}`}
                fill="none"
                stroke={s.stroke}
                strokeWidth={s.width ?? (s.fill ? 1.5 : 2)}
                strokeDasharray={s.dashed ? '4 4' : undefined}
                strokeLinejoin="round"
              />
            ))}
            <Line x1={PAD.left} x2={width - PAD.right} y1={Y(0)} y2={Y(0)} stroke={C.line} strokeWidth={1} />
            {xTicks.map((t) => (
              <SvgText key={t} x={X(t)} y={height - 6} fontSize={11} fill={C.soft} textAnchor="middle">
                {t}
              </SvgText>
            ))}
            {refs
              .filter((r) => r.x >= minAge && r.x <= maxAge)
              .map((r, i) => (
                <G key={i}>
                  <Line x1={X(r.x)} x2={X(r.x)} y1={PAD.top} y2={Y(0)} stroke={r.color} strokeWidth={1} strokeDasharray="3 3" />
                  {r.label ? (
                    <SvgText
                      x={X(r.x) + (r.side === 'left' ? -4 : 4)}
                      y={PAD.top + 9 + (r.row ?? 0) * 13}
                      fontSize={11}
                      fill={r.color}
                      textAnchor={r.side === 'left' ? 'end' : 'start'}
                    >
                      {r.label}
                    </SvgText>
                  ) : null}
                </G>
              ))}
            {pickedRow ? (
              <Line
                x1={X(pickedRow.age + (step ? 0.5 : 0))}
                x2={X(pickedRow.age + (step ? 0.5 : 0))}
                y1={PAD.top}
                y2={Y(0)}
                stroke={C.ink}
                strokeWidth={1}
              />
            ) : null}
          </Svg>
        ) : null}
      </Pressable>
      {pickedRow ? (
        <View style={styles.tip} accessibilityLiveRegion="polite">
          <Text style={styles.tipAge}>Age {pickedRow.age}</Text>
          {series.map((s) => (
            <View key={s.key} style={styles.tipRow}>
              <View style={[styles.tipDot, { backgroundColor: s.stroke }]} />
              <Text style={styles.tipName}>{s.name}</Text>
              <Text style={styles.tipVal}>{tipFmt(val(pickedRow, s.key))}</Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tip: { marginLeft: 14, marginRight: 8, marginBottom: 8, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: C.line, backgroundColor: C.field },
  tipAge: { fontSize: 13, fontWeight: '700', color: C.ink, marginBottom: 4 },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 2 },
  tipDot: { width: 8, height: 8, borderRadius: 4 },
  tipName: { flex: 1, fontSize: 13, color: C.soft },
  tipVal: { fontSize: 13, fontWeight: '600', color: C.ink, fontVariant: ['tabular-nums'] },
});
