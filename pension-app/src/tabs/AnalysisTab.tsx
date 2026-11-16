import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CASH_RATE, LABEL, RLS, SP_FULL, autoSpa, bandOf, gbp, num, odds, potNominal } from '../model/model';
import { Chart } from '../ui/Chart';
import { Btn, C, Card, Details, Field, Gap, H3, Legend, Note, P, Row, SERIF, Stat, Sub, Track, VB, Verdict } from '../ui/kit';
import type { TabProps } from './types';

const LINE_COLOURS = ['#276a58', '#1f4e79', '#9a6417', '#7a6ea6', '#b0413e', '#3d8fa8', '#6b7c85', '#8a9a2b'];

export function AnalysisTab({ s, d, set }: TabProps) {
  const { couple, a, standard, shock, solar, home, pbLuck, p1 } = s;
  const { hh, ladder, chosen, run, target, place, sol, mPayMonthly, mortgageEndAge, dsNet, firstSpAge, earliestCalm, earliestTarget } = d;
  const { pensionPots, cashPots, lineRows, nmpa1, spa1, phase1, phase2, phase3, atAge, retiredRows, runPlusYear, tierBelow, tierGain } = d;

  const [mc, setMc] = useState<{ rows: any[]; total: number } | null>(null);
  const [mcBusy, setMcBusy] = useState(false);
  const alive = useRef(true);
  useEffect(() => () => void (alive.current = false), []);
  // results belong to the plan they were run on
  useEffect(() => setMc(null), [d]);

  const runOdds = () => {
    const ages = [chosen, chosen + 2, chosen + 4, chosen + 6].filter((x) => x <= 80);
    const rows: any[] = [];
    setMcBusy(true);
    setMc({ rows: [], total: ages.length });
    // one age per tick so the screen stays responsive
    const next = (i: number) => {
      if (!alive.current) return;
      if (i >= ages.length) return setMcBusy(false);
      rows.push({ age: ages[i], ...odds({ people: d.peopleEff, pots: d.potsEff, retireAge: ages[i], netTarget: target, a, env: d.env, runs: 250 }) });
      setMc({ rows: [...rows], total: ages.length });
      setTimeout(() => next(i + 1), 30);
    };
    setTimeout(() => next(0), 30);
  };

  const potLabel = (x: any) => `${x.name}${couple ? (x.owner === 'p1' ? ' (mine)' : ' (partner)') : ''}`;
  const here = ladder.find((r) => r.k === standard)!;
  const firstLine = lineRows[0] ?? {};
  const lastLine = lineRows[lineRows.length - 1] ?? {};
  const perYear = (total: number, years: number) => total / Math.max(1, years);
  const whoseSp = (couple ? [s.p1, s.p2] : [s.p1]).map((p: any) => (p.sp ? `age ${p.spAge ?? autoSpa(p.age)}` : 'not counted')).join(' · ');

  return (
    <>
      <H3>Together or on your own</H3>
      <Sub>
        {couple
          ? `Earliest age each lifestyle holds to ${a.planTo} — sharing costs with a partner against funding a one-person household from your own pensions alone.`
          : `You're set to "just me", so everything below is your own pensions funding a one-person household. Switch to "me and a partner" on the Plan tab to compare.`}
      </Sub>
      <Card>
        <View style={styles.tr}>
          <Text style={[styles.th, styles.first]}>Lifestyle</Text>
          <Text style={styles.th}>Together</Text>
          <Text style={styles.th}>Me alone</Text>
          {couple ? <Text style={styles.th}>Them alone</Text> : null}
        </View>
        {ladder.map((r) => (
          <View style={[styles.tr, styles.trBody]} key={r.k}>
            <View style={styles.first}>
              <Text style={styles.tdName}>{LABEL[r.k]}</Text>
              <Text style={styles.tdSub}>
                {gbp(RLS[r.k][hh] / 12)}/mo{couple ? ` · ${gbp(RLS[r.k].one / 12)} solo` : ''}
              </Text>
            </View>
            <Text style={styles.td}>{r.both ?? '—'}</Text>
            <Text style={styles.td}>{r.mine ?? '—'}</Text>
            {couple ? <Text style={styles.td}>{r.theirs ?? '—'}</Text> : null}
          </View>
        ))}
        <Note>
          A dash means not by 75 on these assumptions. "Me alone" uses only the pots marked as mine, my State Pension, and the one-person cost of
          living.
        </Note>
      </Card>

      {couple ? (
        <Verdict kind="go">
          {here.both != null ? (
            <>
              <VB>
                {LABEL[standard]} is doable together at {here.both}.
              </VB>{' '}
              On your own pensions it would be {here.mine ?? 'out of reach before 75'}
              {here.mine != null ? ` — ${Math.abs(here.mine - here.both)} years ${here.mine > here.both ? 'later' : 'earlier'}` : ''}. Two people sharing a
              home need {gbp(RLS[standard].two)} a year between them, against {gbp(RLS[standard].one)} each living separately.
            </>
          ) : (
            <>
              <VB>{LABEL[standard]} doesn't come into reach before 75</VB> on current savings, together or alone.
            </>
          )}
        </Verdict>
      ) : null}

      <H3>What retiring at {chosen} looks like</H3>
      <Card>
        <Stat l="Target" r={`${gbp(target / 12)}/mo · ${gbp(target)}/yr`} />
        <Stat l="Location" r={`${place.name}${num(s.costAdj) !== 0 ? ` · ${num(s.costAdj) > 0 ? '+' : ''}${num(s.costAdj)}% costs` : ''}`} />
        {solar.on ? <Stat l="Solar and battery take off" r={`${gbp(sol.total / 12)}/mo of bills`} /> : null}
        {home.on && mPayMonthly > 0 ? <Stat l={`Mortgage on top until ${mortgageEndAge}`} r={`${gbp(mPayMonthly)}/mo`} /> : null}
        {home.on && home.downsize && dsNet > 0 ? <Stat l={`Downsizing at ${num(home.dsAge)} frees`} r={gbp(dsNet)} /> : null}
        {num(shock.drop) > 0 ? (
          <Stat l="Downturn modelled" r={`${num(shock.drop)}% fall, ${num(shock.recover) === 0 ? 'no recovery' : `${num(shock.recover)} yr recovery`}`} />
        ) : null}
        <Stat l={`Pot at ${chosen}`} r={gbp(run.potAtRetirement)} />
        {couple ? <Stat l="Of which mine" r={gbp(run.mineAtRetirement)} /> : null}
        <Stat l="Drawn each year before State Pension" r={gbp(run.bridgeDraw)} />
        <Stat l="Drawn each year after" r={gbp(run.afterSpDraw)} />
        <Stat l="State Pension starts" r={whoseSp} />
        <Stat l="Bridge to fund alone" r={firstSpAge && firstSpAge > chosen ? `${firstSpAge - chosen} yrs` : 'none'} />
        {home.on && mortgageEndAge > chosen && mPayMonthly > 0 ? (
          <Stat l="Mortgage years in retirement" r={`${Math.round(mortgageEndAge - chosen)} yrs · ${gbp(mPayMonthly * 12 * (mortgageEndAge - chosen))} total`} />
        ) : null}
        <Stat last l="Outcome" r={run.ok ? `holds to ${a.planTo}` : `steps down at ${run.stepDown}`} />
      </Card>
      <Note>
        The gap between the two drawdown figures is the State Pension doing its work: {gbp(SP_FULL)} a year each, inflation-linked and payable for
        life. Retiring before State Pension age means the pots carry the whole cost for those years, which is what usually decides the earliest
        age.
      </Note>

      <H3>Where the money comes from</H3>
      <Card>
        <Stat l={`Pension pots at ${chosen}`} r={gbp(run.dcAtRetirement || 0)} />
        <Stat l="Investment ISAs" r={gbp(run.isaAtRetirement || 0)} />
        <Stat l="Cash savings" r={gbp(run.cashAtRetirement || 0)} />
        <Stat l="Premium Bonds" r={gbp(run.pbAtRetirement || 0)} />
        <Stat strong l="Total" r={gbp(run.potAtRetirement || 0)} />
        <Stat last l="Cash you can reach at any age" r={gbp((run.isaAtRetirement || 0) + (run.pbAtRetirement || 0) + (run.cashAtRetirement || 0))} />
      </Card>

      <H3>Pensions growing to {chosen}</H3>
      <Card style={styles.chartCard}>
        {pensionPots.length === 0 ? (
          <P style={styles.inset}>No pension pots entered.</P>
        ) : (
          <>
            <Chart
              data={lineRows}
              series={[
                ...(pensionPots.length > 1 ? [{ key: '_pens', name: 'All pensions', stroke: C.go, fill: '#e3eeea', width: 1 }] : []),
                ...pensionPots.map((x, k) => ({ key: x.id, name: potLabel(x), stroke: LINE_COLOURS[k % LINE_COLOURS.length] })),
              ]}
            />
            <View style={styles.inset}>
              {pensionPots.map((x, k) => (
                <PotStat key={x.id} color={LINE_COLOURS[k % LINE_COLOURS.length]} label={`${potLabel(x)} · ${potNominal(x, a)}%`} from={firstLine[x.id]} to={lastLine[x.id]} />
              ))}
              {pensionPots.length > 1 ? <Stat strong last l="All pensions" r={`${gbp(firstLine._pens)} → ${gbp(lastLine._pens)}`} /> : null}
            </View>
          </>
        )}
      </Card>

      <H3>Cash and savings growing to {chosen}</H3>
      <Card style={styles.chartCard}>
        {cashPots.length === 0 ? (
          <P style={styles.inset}>No ISAs, cash savings or Premium Bonds entered — add them on the Plan tab.</P>
        ) : (
          <>
            <Chart
              data={lineRows}
              series={[
                ...(cashPots.length > 1 ? [{ key: '_cash', name: 'All savings', stroke: C.mine, fill: '#e4ecf3', width: 1 }] : []),
                ...cashPots.map((x, k) => ({ key: x.id, name: potLabel(x), stroke: LINE_COLOURS[(k + 1) % LINE_COLOURS.length] })),
              ]}
            />
            <View style={styles.inset}>
              {cashPots.map((x, k) => {
                const kind = x.kind === 'cash' ? 'cash' : x.kind === 'pb' ? 'bonds' : 'invested';
                const rate = x.kind === 'pb' ? `${((potNominal(x, a) * pbLuck) / 100).toFixed(2)}%` : `${potNominal(x, a)}%`;
                return (
                  <PotStat key={x.id} color={LINE_COLOURS[(k + 1) % LINE_COLOURS.length]} label={`${potLabel(x)} · ${kind}, ${rate}`} from={firstLine[x.id]} to={lastLine[x.id]} />
                );
              })}
              {cashPots.length > 1 ? <Stat strong last l="All savings" r={`${gbp(firstLine._cash)} → ${gbp(lastLine._cash)}`} /> : null}
            </View>
          </>
        )}
        <Note style={styles.inset}>
          In today's money, so a cash pot earning {num(a.cashRate, CASH_RATE)}% against {a.inflation}% inflation looks almost flat — that's
          accurate, it's only just keeping its buying power. Invested pots climb faster and can fall; cash climbs slowly and can't. Premium Bonds
          are shown at your luck setting on the Growth tab.
        </Note>
      </Card>

      <H3>Stage 1 · the cash bridge</H3>
      <Card>
        {chosen >= nmpa1 ? (
          <P>
            No bridge needed — you stop at {chosen}, and pensions are already reachable from {nmpa1}.
          </P>
        ) : phase1.years === 0 ? (
          <P>Nothing to fund here yet.</P>
        ) : (
          <>
            <Stat l="Years to cover" r={`${chosen} to ${nmpa1} · ${phase1.years} yrs`} />
            <Stat l="Taken from cash and ISAs" r={gbp(phase1.cash)} />
            <Stat l="A year" r={gbp(perYear(phase1.cash, phase1.years))} />
            {phase1.dc > 1 ? <Stat l="Taken from pensions" r={gbp(phase1.dc)} /> : null}
            <Stat last l={`Cash left at ${nmpa1}`} r={atAge(nmpa1) ? gbp(atAge(nmpa1).cash) : '—'} />
          </>
        )}
        <Note>
          Pensions are locked until {nmpa1}, so anything before that has to come from ISAs, Premium Bonds and other savings. This is the stage
          that decides whether an early finish is possible at all — a large pension pot is no help here.
        </Note>
      </Card>

      <H3>Stage 2 · living off the pensions</H3>
      <Card>
        {phase2.years === 0 ? (
          <P>
            Nothing in this stage — the State Pension starts at {spa1}, on or before the age you'd reach the pots.
          </P>
        ) : (
          <>
            <Stat l="Years to cover" r={`${Math.max(chosen, nmpa1)} to ${spa1} · ${phase2.years} yrs`} />
            <Stat l="Drawn from pensions" r={gbp(phase2.dc)} />
            <Stat l="Topped up from cash" r={gbp(phase2.cash)} />
            <Stat l="A year in total" r={gbp(perYear(phase2.dc + phase2.cash, phase2.years))} />
            {phase2.db > 0 ? <Stat l="Final salary pensions paid" r={gbp(phase2.db)} /> : null}
            <Stat last l={`Pension pots left at ${spa1}`} r={atAge(spa1) ? gbp(atAge(spa1).dc) : '—'} />
          </>
        )}
        <Note>
          These are the heaviest years: the pots carry the whole cost with no State Pension behind them, which is why stopping a few years before{' '}
          {spa1} costs so much more than the same years afterwards.
        </Note>
      </Card>

      <H3>Stage 3 · once the State Pension starts</H3>
      <Card>
        <Stat l={`From ${spa1} to ${a.planTo}`} r={`${phase3.years} yrs`} />
        <Stat l="State Pension pays" r={`${gbp(perYear(phase3.state, phase3.years))}/yr`} />
        {phase3.db > 0 ? <Stat l="Final salary pensions" r={`${gbp(perYear(phase3.db, phase3.years))}/yr`} /> : null}
        <Stat l="Pots still top up" r={`${gbp(perYear(phase3.dc + phase3.cash, phase3.years))}/yr`} />
        <Stat
          last
          l="Drawdown falls by"
          r={
            phase2.years > 0
              ? `${gbp(Math.max(0, perYear(phase2.dc + phase2.cash, phase2.years) - perYear(phase3.dc + phase3.cash, phase3.years)))}/yr`
              : '—'
          }
        />
      </Card>

      <Card style={[styles.chartCard, { marginTop: 10 }]}>
        <Chart
          data={retiredRows}
          step
          refs={[{ x: spa1, label: 'State Pension', color: C.warn }]}
          series={[
            { key: 'drawCash', name: 'Cash and ISAs', stroke: C.mine, fill: '#bcd0e0', stack: true },
            { key: 'drawDc', name: 'Pension pots', stroke: C.go, fill: '#cadfd8', stack: true },
            { key: 'db', name: 'Final salary', stroke: '#7a6ea6', fill: '#d6d1e8', stack: true },
            { key: 'state', name: 'State Pension', stroke: C.warn, fill: '#ecdcbe', stack: true },
          ]}
        />
        <Legend
          items={[
            { color: C.mine, label: 'Cash' },
            { color: C.go, label: 'Pensions' },
            { color: C.warn, label: 'State' },
          ]}
        />
      </Card>

      <H3>Odds, not a single answer</H3>
      <Card>
        <P style={{ marginBottom: 10 }}>
          Everything else here runs one smooth path. This runs 250 random ones for each age, with returns scattered around your assumption, and
          counts how often the money lasts to {a.planTo}.
        </P>
        <Row>
          <Field label="Volatility % a year" value={a.vol} onText={(t) => set({ a: { ...a, vol: num(t, 12) } })} />
          <Btn label={mcBusy ? 'Running…' : 'Run the odds'} onPress={runOdds} disabled={mcBusy} />
        </Row>
        {mc ? (
          <View style={{ marginTop: 12 }}>
            {mc.rows.map((r) => (
              <View key={r.age} style={{ marginBottom: 10 }}>
                <Stat last l={`Stop at ${r.age}`} r={`${r.pct}% of futures${r.medianFail ? ` · typical shortfall from ${r.medianFail}` : ''}`} />
                <Track fill={r.pct} fillColor={r.pct >= 85 ? C.go : r.pct >= 70 ? '#c9a227' : C.stop} />
              </View>
            ))}
            {!mcBusy ? (
              <Note>
                Planners usually treat 85% and up as comfortable and below 70% as a plan that needs changing. A failure here doesn't mean
                destitution — it means the step down to pension-only income arrives at the age shown, which for most people means less travel and
                eating out, not the workhouse.
              </Note>
            ) : null}
          </View>
        ) : (
          <Note>Takes a few seconds.</Note>
        )}
      </Card>

      <H3>If the pots run dry</H3>
      <Card>
        {run.ok ? (
          <P>They don't, at {chosen}. Pull the slider on the Plan tab to an earlier age and this fills in with the income you'd fall back on.</P>
        ) : (
          <>
            <Stat l="Pots empty at" r={`age ${run.stepDown}`} />
            <Stat l="Income then" r={`${gbp((run.fallbackNow ?? 0) / 12)}/mo`} />
            <Stat l="Income once all pensions pay" r={`${gbp((run.fallbackLater ?? 0) / 12)}/mo`} />
            <Stat last l="Standard of living then" r={bandOf(run.fallbackLater ?? 0, hh)} />
            <Note>
              Running the pot down isn't ruin — the State Pension keeps paying for life. It's a step down in lifestyle at a fixed age, and one you
              can plan for deliberately: spending more in your sixties and seventies while you're fit, then living on the State Pension and any
              final salary pension later.
            </Note>
          </>
        )}
      </Card>

      <H3>Levers</H3>
      <Card>
        <Stat
          l={`Working to ${chosen + 1} instead`}
          r={`${gbp(runPlusYear.potAtRetirement - run.potAtRetirement)} more pot · ${runPlusYear.ok ? `holds to ${a.planTo}` : `steps down at ${runPlusYear.stepDown}`}`}
        />
        <Stat l="£100 a month more saved" r={`${gbp(d.fvExtra100)} more by ${chosen}`} />
        <Stat last={!(num(shock.drop) > 0) && !(solar.on && sol.total > 0)} l={`Aiming at ${LABEL[tierBelow]} instead`} r={tierGain == null ? '—' : `${tierGain} yrs earlier`} />
        {num(shock.drop) > 0 ? (
          <Stat
            last={!(solar.on && sol.total > 0)}
            l="Cost of the downturn"
            r={earliestCalm == null || earliestTarget == null ? '—' : earliestTarget === earliestCalm ? 'no delay' : `${earliestTarget - earliestCalm} yrs`}
          />
        ) : null}
        {solar.on && sol.total > 0 ? <Stat last l="Worth of the solar saving" r={`${gbp(sol.total * 25)} over 25 yrs`} /> : null}
        <Note>
          Working one more year both adds a year of saving and removes a year of spending, which is why it moves the answer so much more than
          saving a bit extra does.
        </Note>
      </Card>

      <Details summary="What this model does and doesn't do">
        <Note>
          Lifestyle figures are the Pensions UK (formerly PLSA) Retirement Living Standards, June 2026 update, for households outside London:
          Minimum {gbp(RLS.minimum.one)} a year for one person and {gbp(RLS.minimum.two)} for two, Moderate {gbp(RLS.moderate.one)} and{' '}
          {gbp(RLS.moderate.two)}, Comfortable {gbp(RLS.comfortable.one)} and {gbp(RLS.comfortable.two)}. They're after tax and exclude rent and
          mortgage — add your housing costs on the Lifestyle tab if you'll still be paying. London runs roughly £1,300–£3,200 a year higher.
        </Note>
        <Note>
          Income is drawn flexibly from the pots each year rather than by buying an annuity. For a couple the target is split evenly for tax, so
          a household gets two personal allowances. Withdrawals come from your own pot once you're old enough to touch it, then savings, then
          your partner's. Unspent guaranteed income is saved rather than lost.
        </Note>
        <Note>
          Not modelled: Scottish income tax, or the fact that ISA and Premium Bond withdrawals aren't taxed (so the model is a little cautious
          where savings do the work). Premium Bonds are grown at the prize fund rate, which is an average across every holder — most people win
          less than it, some win nothing for years, and the rate itself changes several times a year. The downturn slider applies one fall of a
          size and timing you choose; real markets deliver several, at times nobody picks. Solar output assumes a well-sited, roughly
          south-facing array and ignores the cost of installing or replacing it. A planning sketch, not financial advice — Pension Wise is free
          from 50, and an FCA-regulated adviser is worth the fee for a decision this size.
        </Note>
      </Details>
      <Gap h={8} />
    </>
  );
}

function PotStat({ color, label, from, to }: { color: string; label: string; from: number; to: number }) {
  return (
    <Stat
      l={
        <>
          <Text style={{ color }}>● </Text>
          {label}
        </>
      }
      r={`${gbp(from || 0)} → ${gbp(to || 0)}`}
    />
  );
}

const styles = StyleSheet.create({
  chartCard: { paddingTop: 14, paddingRight: 6, paddingBottom: 6, paddingLeft: 0 },
  inset: { paddingHorizontal: 14, paddingBottom: 8 },
  tr: { flexDirection: 'row', alignItems: 'center' },
  trBody: { borderTopWidth: 1, borderTopColor: C.line, paddingVertical: 10 },
  th: { flex: 1, textAlign: 'right', fontSize: 12, fontWeight: '600', color: C.soft, paddingBottom: 8 },
  td: { flex: 1, textAlign: 'right', fontFamily: SERIF, fontSize: 17, color: C.ink, fontVariant: ['tabular-nums'] },
  first: { flex: 1.6, textAlign: 'left' },
  tdName: { fontSize: 14, color: C.ink },
  tdSub: { fontSize: 12, color: C.soft },
});
