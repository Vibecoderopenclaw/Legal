import { StyleSheet, Text, View } from 'react-native';
import { PB_CAP, PB_RATE, gbp, num } from '../model/model';
import { Chart } from '../ui/Chart';
import { C, Card, Field, Gap, H3, Legend, Note, P, Range, Row, SERIF, Stat, Sub } from '../ui/kit';
import type { TabProps } from './types';

export function GrowthTab({ s, d, set }: TabProps) {
  const { a, p1, pbLuck } = s;
  const { gr, gAge, earliestTarget, climb, pbNow, pbAverage, pbPrizeCount } = d;
  const milestones = gr.rows.filter((r: any, i: number) => i === 0 || r.age % 5 === 0 || i === gr.rows.length - 1);

  return (
    <>
      <H3>Pot size by age</H3>
      <Sub>
        Everything you're paying in, compounding at your growth assumption, in today's money. Nothing is spent here — this is the climb, not the
        descent.
      </Sub>

      <Card>
        <Range
          label={`Project to age ${gAge} — ${gAge - p1.age} years from now`}
          min={Math.min(p1.age, 84)}
          max={85}
          value={gAge}
          onChange={(v) => set({ growAge: v })}
        />
        <Gap h={10} />
        <Stat l="Where you are today" r={gbp(gr.start)} />
        <Stat l={`Paid in by ${gAge}`} r={gbp(gr.last.paidIn)} />
        <Stat l="Growth earned" r={gbp(gr.last.growth)} />
        <Stat strong l={`Total at ${gAge}`} r={gbp(gr.last.total)} />
        <Stat l="Growth as a share of the pot" r={`${gr.last.total > 0 ? Math.round((gr.last.growth / gr.last.total) * 100) : 0}%`} />
        <Stat last={!(gr.last.interest > 0)} l="Going in a year" r={gbp(gr.perYear)} />
        {gr.last.interest > 0 ? <Stat last l={`Interest on cash by ${gAge}`} r={`${gbp(gr.last.interest)} real`} /> : null}
        {earliestTarget != null && climb.atEarliest != null ? (
          <Note>
            At your earliest retirement age of {earliestTarget} the pots reach {gbp(climb.atEarliest)}.
          </Note>
        ) : null}
      </Card>

      <Card style={[styles.chartCard, { marginTop: 10 }]}>
        <Chart
          data={gr.rows}
          height={240}
          refs={earliestTarget != null && earliestTarget <= gAge ? [{ x: earliestTarget, label: 'could stop', color: C.go, side: 'left' }] : []}
          series={[
            { key: 'dc', name: 'Pensions', stroke: C.go, fill: '#cadfd8', stack: true },
            { key: 'isa', name: 'ISAs and investments', stroke: C.mine, fill: '#bcd0e0', stack: true },
            { key: 'cash', name: 'Cash savings', stroke: '#6b7c85', fill: '#dde3e6', stack: true },
            { key: 'pb', name: 'Premium Bonds', stroke: C.warn, fill: '#ecdcbe', stack: true },
          ]}
        />
        <Legend
          items={[
            { color: C.go, label: 'Pensions' },
            { color: C.mine, label: 'ISAs' },
            { color: '#6b7c85', label: 'Cash' },
            { color: C.warn, label: 'Bonds' },
          ]}
        />
      </Card>

      <H3>Milestones</H3>
      <Card>
        <View style={styles.tr}>
          <Text style={[styles.th, styles.first]}>Age</Text>
          <Text style={styles.th}>Pensions</Text>
          <Text style={styles.th}>Cash</Text>
          <Text style={styles.th}>Total</Text>
        </View>
        {milestones.map((r: any) => (
          <View style={[styles.tr, styles.trBody]} key={r.age}>
            <Text style={[styles.td, styles.first, styles.tdAge]}>{r.age}</Text>
            <Text style={[styles.td, { fontSize: 15 }]}>{gbp(r.dc)}</Text>
            <Text style={[styles.td, { fontSize: 15 }]}>{gbp(r.isa + r.pb + r.cash)}</Text>
            <Text style={styles.td}>{gbp(r.total)}</Text>
          </View>
        ))}
      </Card>

      <H3>Premium Bond winnings</H3>
      <Card>
        {pbNow <= 0 ? (
          <P>No Premium Bonds entered yet — add them as a savings pot on the Plan tab and the expected winnings appear here.</P>
        ) : (
          <>
            <Stat l="Held now" r={gbp(pbNow)} />
            <Stat l={`Average return at ${num(a.pbRate, PB_RATE)}%`} r={`${gbp(pbAverage)}/yr`} />
            <Stat l="Prizes you'd expect" r={`${pbPrizeCount.toFixed(1)} a year`} />
            <Stat l="At your luck setting" r={`${gbp((pbAverage * pbLuck) / 100)}/yr`} />
            <Stat l={`Won by ${gAge}`} r={gbp(gr.last.prizes)} />
            <Stat last l={`Holding at ${gAge}`} r={gbp(gr.last.pb)} />
            <Gap h={12} />
            <Range label={`Luck: ${pbLuck}% of the advertised rate`} min={40} max={130} step={5} value={pbLuck} onChange={(v) => set({ pbLuck: v })} />
            <Row style={{ marginTop: 10 }}>
              <Field label="Odds per £1 bond, 1 in" value={s.pbOdds} onText={(t) => set({ pbOdds: num(t, 21000) })} />
              <Field label="Prize fund rate %" value={a.pbRate} onText={(t) => set({ a: { ...a, pbRate: num(t, PB_RATE) } })} />
            </Row>
          </>
        )}
        <Note>
          The advertised rate is an average across every bond held, and averages are not what most people get: a slice of the fund pays the rare
          six-figure prizes, so the typical holder lands below the headline while a few land far above. That's why the luck slider defaults to
          80%. Holding the full {gbp(PB_CAP)} still gives no guarantee of winning in any given month, and unlike interest, nothing compounds
          unless you reinvest the prizes — which the model assumes you do, up to the cap.
        </Note>
      </Card>

      <H3>What moves the climb</H3>
      <Card>
        <Stat l={`£100 a month more, to ${gAge}`} r={gbp(climb.plus100)} />
        <Stat l="Growth 1% higher" r={gbp(climb.growthUp)} />
        <Stat l="Growth 1% lower" r={gbp(climb.growthDown)} />
        <Stat last l="Five more years of saving" r={gbp(climb.fiveMore)} />
        <Note>
          A percentage point of growth is worth more than a hundred pounds a month over a long run, and neither is under your control the way the
          years are. All figures are after inflation, so a pot that looks flat in real terms is still growing in cash terms.
        </Note>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  chartCard: { paddingTop: 14, paddingRight: 6, paddingBottom: 6, paddingLeft: 0 },
  tr: { flexDirection: 'row', alignItems: 'baseline' },
  trBody: { borderTopWidth: 1, borderTopColor: C.line, paddingVertical: 10 },
  th: { flex: 1, textAlign: 'right', fontSize: 12, fontWeight: '600', color: C.soft, paddingBottom: 8 },
  td: { flex: 1, textAlign: 'right', fontFamily: SERIF, fontSize: 17, color: C.ink, fontVariant: ['tabular-nums'] },
  first: { flex: 0.5, textAlign: 'left' },
  tdAge: { fontFamily: undefined, fontSize: 14 },
});
