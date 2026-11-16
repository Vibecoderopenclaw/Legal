import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { newId, restore, salaryAnnual, snapshot } from '../model/derive';
import { ANNUAL_ALLOWANCE, CASH_RATE, LABEL, ORDER, PB_CAP, PB_RATE, PLACES, RLS, SP_FULL, autoNmpa, autoSpa, bandOf, gbp, num, potNominal } from '../model/model';
import { Chart, poundsK1 } from '../ui/Chart';
import { AddBtn, B, Btn, C, Card, Details, Field, Gap, H2, Legend, Note, P, Range, Row, SERIF, Seg, Select, SmallBtn, Stat, Switch, Track, VB, Verdict, Warn, st } from '../ui/kit';
import type { TabProps } from './types';

const R = { retireAt: null };
const POT_KINDS = [
  { value: 'dc', label: 'Pension pot' },
  { value: 'db', label: 'Final salary / DB pension' },
  { value: 'isa', label: 'Stocks and shares ISA or investments' },
  { value: 'cash', label: 'Cash savings or cash ISA' },
  { value: 'pb', label: 'Premium Bonds' },
];
const SHOCKS: [string, number, number][] = [
  ['None', 0, 0],
  ['Mild', 15, 3],
  ['Bad', 30, 5],
  ['Severe', 45, 8],
];
const realPct = (nominal: number, inflation: number) => (((1 + nominal / 100) / (1 + inflation / 100) - 1) * 100).toFixed(1);

export function PlanTab({ s, d, set, asap, onAsap, onLoad }: TabProps & { asap: string; onAsap: () => void; onLoad: (plan: any) => void }) {
  const { couple, p1, p2, pots, a, shock, standard, customMonthly } = s;
  const { hh, place, cost, run, chosen, target, ladder, earliestTarget, earliestCalm, incomeRows, incFirst, incAtSp, incLowest } = d;
  const people = couple ? [p1, p2] : [p1];

  const setA = (patch: any, reset = false) => set({ a: { ...a, ...patch }, ...(reset ? R : {}) });
  const setShock = (patch: any) => set({ shock: { ...shock, ...patch }, ...R });
  const setPot = (id: string, patch: any, reset = false) => set({ pots: pots.map((x: any) => (x.id === id ? { ...x, ...patch } : x)), ...(reset ? R : {}) });
  const addPot = (kind: string) =>
    set({
      pots: [
        ...pots,
        {
          id: newId(),
          owner: 'p1',
          kind,
          name: kind === 'dc' ? 'Pension pot' : kind === 'db' ? 'Final salary pension' : kind === 'pb' ? 'Premium Bonds' : kind === 'cash' ? 'Cash savings' : 'Investment ISA',
          value: kind === 'db' ? 8000 : kind === 'pb' || kind === 'cash' ? 10000 : 20000,
          monthly: 0,
          payAge: 65,
        },
      ],
    });
  const pickPlace = (id: string) => {
    const pl = PLACES.find((x) => x.id === id);
    set({ placeId: id, ...(pl ? { costAdj: pl.costAdj } : {}), ...R });
  };

  const span = Math.max(1, 75 - p1.age);
  const pos = (age: number) => ((age - p1.age) / span) * 100;
  const shockWhen = num(shock.when);
  const sliderAge = Math.min(75, Math.max(p1.age, chosen));

  return (
    <>
      <Seg
        style={{ marginTop: 12 }}
        options={[
          { label: 'Just me', on: !couple, onPress: () => set({ couple: false }) },
          { label: 'Me and a partner', on: couple, onPress: () => set({ couple: true }) },
        ]}
      />

      <H2>Where you'll live</H2>
      <Card>
        <Row>
          <Select wide label="Location" value={s.placeId} options={PLACES.map((pl) => ({ value: pl.id, label: pl.name }))} onChange={pickPlace} />
        </Row>
        <Row style={{ marginTop: 8 }}>
          <Field label="Sunshine, kWh per kWp" value={place.yield} readOnly />
          <Field label="Living costs vs UK average %" value={s.costAdj} onText={(t) => set({ costAdj: num(t, 0), ...R })} />
        </Row>
        <Note>
          Location does two things here: it sets how much a solar array generates, and it nudges the cost of the lifestyle you're aiming at. The
          cost figure is a rough steer you should overwrite with what you actually know — the living standards themselves are UK research.
        </Note>
        {place.frozen ? (
          <Note>
            <Warn>
              Living there freezes your State Pension: it's paid at the rate you first get it and never uprated, so it loses value every year.
              The model now runs it down in line with inflation.
            </Warn>
          </Note>
        ) : null}
      </Card>

      <H2>Pick a lifestyle</H2>
      <Btn label="Get me retired as soon as possible" onPress={onAsap} style={{ marginBottom: 10, flexGrow: 0, flexBasis: 'auto' }} />
      {asap ? (
        <Verdict kind="go" style={{ marginTop: 0, marginBottom: 10 }}>
          {asap}
        </Verdict>
      ) : null}
      {ORDER.map((k) => {
        const r = ladder.find((x) => x.k === k)!;
        const on = standard === k && customMonthly === '';
        return (
          <Pressable
            key={k}
            onPress={() => set({ standard: k, customMonthly: '', ...R })}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${LABEL[k]}, ${gbp(cost(RLS[k][hh]) / 12)} a month, ${r.both == null ? 'not reachable by 75' : `earliest age ${r.both}`}`}
            style={[local.rung, on && local.rungOn]}
          >
            <View style={local.rungTop}>
              <View style={{ flex: 1 }}>
                <Text style={local.rungName}>{LABEL[k]}</Text>
                <Text style={local.rungMo}>
                  {gbp(cost(RLS[k][hh]) / 12)} a month · {RLS[k].blurb}
                </Text>
                {RLS[k].mid ? <Text style={[local.rungMo, { opacity: 0.75 }]}>Between the published bands</Text> : null}
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={local.rungBig}>{r.both == null ? '—' : r.both}</Text>
                <Text style={local.rungSmall}>{r.both == null ? 'not by 75' : `in ${r.both - p1.age} yrs`}</Text>
              </View>
            </View>
            <Track
              fill={r.both == null ? 100 : pos(r.both)}
              dots={[
                ...(r.mine != null && couple ? [{ at: pos(r.mine), color: C.mine }] : []),
                ...(r.both != null ? [{ at: pos(r.both), color: C.go }] : []),
              ]}
            />
          </Pressable>
        );
      })}
      {couple ? <Legend items={[{ color: C.go, label: 'Together' }, { color: C.mine, label: 'On your own savings' }]} /> : null}

      {s.ls.on && customMonthly === '' ? (
        <Verdict kind="go" style={{ marginTop: 4 }}>
          <VB>{gbp(d.lsTarget / 12)} a month.</VB> Your own spending plan, {d.lsDelta >= 0 ? 'up' : 'down'} {gbp(Math.abs(d.lsDelta) / 12)} a month on
          the {LABEL[standard].toLowerCase()} benchmark. Edit it on the Lifestyle tab.
        </Verdict>
      ) : null}
      <Row style={{ marginTop: 10 }}>
        <Field
          wide
          label="Or set your own monthly target, after tax"
          placeholder={`e.g. ${Math.round(RLS.moderate[hh] / 12)}`}
          value={customMonthly}
          onText={(t) => set({ customMonthly: t, ...R })}
        />
      </Row>

      <H2>Test a retirement age</H2>
      <Card>
        <Range
          label={`Stop work at ${chosen}${couple ? `, partner at ${p2.age + chosen - p1.age}` : ''}`}
          min={Math.min(p1.age, 74)}
          max={75}
          value={sliderAge}
          onChange={(v) => set({ retireAt: v })}
        />
        {run.ok ? (
          <Verdict kind="go">
            <VB>That holds up.</VB> {gbp(target / 12)} a month all the way to {a.planTo}
            {run.potAtRetirement > 0 ? `, from a pot of about ${gbp(run.potAtRetirement)}.` : '.'}
          </Verdict>
        ) : (
          <Verdict kind="warn">
            <VB>Lifestyle changes at {run.stepDown}.</VB> The pots are empty by then, so income drops to whatever the pensions pay:{' '}
            {run.fallbackNow != null ? gbp(run.fallbackNow / 12) : '—'} a month at {run.stepDown}
            {run.fallbackLater != null && Math.abs(run.fallbackLater - (run.fallbackNow ?? 0)) > 200
              ? `, rising to ${gbp(run.fallbackLater / 12)} once the State Pension starts`
              : ''}
            . That is {run.fallbackLater != null ? bandOf(run.fallbackLater, hh) : '—'} living, not {LABEL[standard].toLowerCase()}.
          </Verdict>
        )}
        {earliestTarget != null ? (
          <Note>
            Earliest age this target holds to {a.planTo}: <B>{earliestTarget}</B>. You can't touch a pension pot before {autoNmpa(p1.age)}, so only
            ISAs and other savings can bridge the years before that.
          </Note>
        ) : null}
      </Card>

      <H2>Savings over time</H2>
      <Card style={local.chartCard}>
        <Chart
          data={d.chartData}
          refs={[
            { x: chosen, label: 'retire', color: C.go, side: d.firstSpAge && d.firstSpAge > chosen ? ('left' as const) : ('right' as const) },
            ...(d.firstSpAge ? [{ x: d.firstSpAge, label: 'State Pension', color: C.warn, row: 1, side: d.firstSpAge > chosen ? ('right' as const) : ('left' as const) }] : []),
          ]}
          series={[
            { key: 'total', name: couple ? 'Both together' : 'My savings', stroke: C.go, fill: '#cadfd8', width: 2 },
            ...(couple ? [{ key: 'mine', name: 'Mine only', stroke: C.mine }] : []),
          ]}
        />
        {couple ? <Legend items={[{ color: C.go, label: 'Both together' }, { color: C.mine, label: 'Mine only' }]} /> : null}
      </Card>

      <H2>Income over time</H2>
      <Card style={local.chartCard}>
        {incomeRows.length === 0 ? (
          <P style={local.inset}>Move the retirement age slider to see your income.</P>
        ) : (
          <>
            <Chart
              data={incomeRows}
              step
              height={240}
              yFmt={poundsK1}
              tipFmt={(v) => `${gbp(v)}/mo`}
              refs={[{ x: d.spa1, color: C.warn }]}
              series={[
                { key: 'state', name: 'State Pension', stroke: C.warn, fill: '#ecdcbe', stack: true },
                { key: 'db', name: 'Final salary', stroke: '#7a6ea6', fill: '#d6d1e8', stack: true },
                { key: 'work', name: 'Part-time work', stroke: '#b0413e', fill: '#efd3d1', stack: true },
                { key: 'pension', name: 'From pensions', stroke: C.go, fill: '#cadfd8', stack: true },
                { key: 'cash', name: 'From savings', stroke: C.mine, fill: '#bcd0e0', stack: true },
                { key: 'net', name: 'In your pocket', stroke: C.ink, width: 2 },
                { key: 'need', name: 'Target', stroke: C.ink, dashed: true, width: 1 },
              ]}
            />
            <Legend
              items={[
                { color: C.warn, label: 'State' },
                { color: C.go, label: 'Pensions' },
                { color: C.mine, label: 'Savings' },
                { color: C.ink, label: 'After tax' },
              ]}
            />
            <View style={local.inset}>
              {incFirst ? <Stat l={`First year, at ${incFirst.age - 1}`} r={`${gbp(incFirst.net)}/mo after tax`} /> : null}
              {incAtSp ? <Stat l="Once the State Pension starts" r={`${gbp(incAtSp.net)}/mo · ${gbp(incAtSp.state)} of it State`} /> : null}
              {incLowest && incLowest.net < incLowest.need - 5 ? (
                <Stat l={`Lowest year, at ${incLowest.age - 1}`} r={`${gbp(incLowest.net)}/mo`} color={C.stop} />
              ) : null}
              <Note>
                The coloured bands are where each pound comes from before tax; the solid line is what reaches your account after tax, and the
                dashed line is what you're aiming for. Where the solid line drops below the dashed one, the pots have run dry and you're living
                on guaranteed income alone. All in today's money, so a flat line means your buying power holds steady. Tap the chart to read a
                year.
              </Note>
            </View>
          </>
        )}
      </Card>

      <H2>People</H2>
      {people.map((p: any, i: number) => {
        const key = i === 0 ? 'p1' : 'p2';
        const setP = (patch: any, reset = false) => set({ [key]: { ...p, ...patch }, ...(reset ? R : {}) });
        return (
          <View style={st.potcard} key={p.id}>
            <View style={st.pothead}>
              <Text style={local.strong}>{i === 0 ? 'You' : 'Your partner'}</Text>
            </View>
            <Row>
              <Field label="Age now" value={p.age} onText={(t) => setP({ age: Math.min(110, Math.round(num(t, 0))) }, true)} />
              <Field label="State Pension age" value={p.spAge ?? autoSpa(p.age)} onText={(t) => setP({ spAge: num(t, 67) })} />
              <Field label="State Pension a year" value={p.spAmount} onText={(t) => setP({ spAmount: num(t, 0) })} />
            </Row>
            <Switch label="Include the State Pension" value={p.sp} onChange={(v) => setP({ sp: v })} />
            <Switch label="Work out contributions from salary" value={!!p.useSalary} onChange={(v) => setP({ useSalary: v }, true)} />
            {p.useSalary ? (
              <>
                <Row>
                  <Field label="Salary" value={p.salary} onText={(t) => setP({ salary: t }, true)} />
                  <Field label="You %" value={p.ownPct} onText={(t) => setP({ ownPct: t }, true)} />
                  <Field label="Employer %" value={p.empPct} onText={(t) => setP({ empPct: t }, true)} />
                </Row>
                <Gap />
                <Stat last l="Going in" r={`${gbp(salaryAnnual(p) / 12)}/mo · ${gbp(salaryAnnual(p))}/yr`} />
                {salaryAnnual(p) > ANNUAL_ALLOWANCE ? (
                  <Note style={{ color: C.warn }}>
                    That's over the {gbp(ANNUAL_ALLOWANCE)} annual allowance, so the excess is taxable unless carry-forward from the last three
                    years covers it.
                  </Note>
                ) : null}
                <Note>This replaces the monthly figures on their pension pots.</Note>
              </>
            ) : null}
          </View>
        );
      })}
      <Note>
        Full new State Pension is {gbp(SP_FULL)} a year in 2026/27. Check your own forecast on gov.uk — gaps in National Insurance reduce it.
      </Note>

      <H2>Pensions and savings</H2>
      {pots.map((x: any) => (
        <View style={st.potcard} key={x.id}>
          <View style={st.pothead}>
            <Field text value={x.name} onText={(t) => setPot(x.id, { name: t })} style={{ flexBasis: 0, minWidth: 0 }} />
            <SmallBtn label="Remove" onPress={() => set({ pots: pots.filter((p: any) => p.id !== x.id), ...R })} />
          </View>
          <Row>
            <Select label="Type" value={x.kind} options={POT_KINDS} onChange={(v) => setPot(x.id, { kind: v }, true)} />
            {couple ? (
              <Select
                label="Whose"
                value={x.owner}
                options={[
                  { value: 'p1', label: 'Mine' },
                  { value: 'p2', label: "Partner's" },
                ]}
                onChange={(v) => setPot(x.id, { owner: v }, true)}
              />
            ) : null}
          </Row>
          <Row style={{ marginTop: 8 }}>
            {x.kind === 'db' ? (
              <>
                <Field label="Income a year" value={x.value} onText={(t) => setPot(x.id, { value: t }, true)} />
                <Field label="Payable from age" value={x.payAge} onText={(t) => setPot(x.id, { payAge: t }, true)} />
              </>
            ) : (
              <>
                <Field label="Value now" value={x.value} onText={(t) => setPot(x.id, { value: t }, true)} />
                <Field label="Paid in monthly" value={x.monthly} onText={(t) => setPot(x.id, { monthly: t }, true)} />
              </>
            )}
          </Row>
          {x.kind === 'dc' ? <Note>Include your contribution and your employer's.</Note> : null}
          {x.kind === 'dc' || x.kind === 'isa' || x.kind === 'cash' ? (
            <Row style={{ marginTop: 8 }}>
              <Field
                label={x.kind === 'cash' ? 'Interest rate %' : 'Growth rate %'}
                value={x.rate ?? ''}
                placeholder={`${potNominal({ ...x, rate: '' }, a)} (default)`}
                onText={(t) => setPot(x.id, { rate: t }, true)}
              />
              <View style={st.f} />
            </Row>
          ) : null}
          {x.kind === 'isa' ? (
            <Note>Invested, so it rises and falls with markets. Reachable at any age, which makes it a bridge for an early finish.</Note>
          ) : null}
          {x.kind === 'cash' ? (
            <Note>
              Earns interest and never falls in a crash — but at {num(a.cashRate, CASH_RATE)}% against {a.inflation}% inflation it barely grows in
              real terms. Good for the bridge years, poor for the long haul.
            </Note>
          ) : null}
          {x.kind === 'db' ? <Note>Assumed to rise with inflation once in payment.</Note> : null}
          {x.kind === 'pb' ? (
            <>
              <Note>
                Prizes are tax-free and the money is reachable at any age. Grown at the prize fund rate set in Assumptions (
                {num(a.pbRate, PB_RATE)}%) — that's the average across all holders, and with typical luck you'd do a bit worse.
              </Note>
              {d.pbTotals[x.owner] > PB_CAP ? (
                <Note>
                  <Warn>
                    That's {gbp(d.pbTotals[x.owner])} of Premium Bonds for one person. The limit is {gbp(PB_CAP)}; anything over it is treated as
                    ordinary savings.
                  </Warn>
                </Note>
              ) : null}
            </>
          ) : null}
        </View>
      ))}
      <AddBtn label="+ Add a pension pot" onPress={() => addPot('dc')} />
      <Row style={{ marginTop: 8 }}>
        <AddBtn style={local.addHalf} label="+ Final salary pension" onPress={() => addPot('db')} />
        <AddBtn style={local.addHalf} label="+ Investment ISA" onPress={() => addPot('isa')} />
        <AddBtn style={local.addHalf} label="+ Cash savings" onPress={() => addPot('cash')} />
        <AddBtn style={local.addHalf} label="+ Premium Bonds" onPress={() => addPot('pb')} />
      </Row>

      <H2>Market conditions</H2>
      <Card>
        <Seg style={{ marginBottom: 12 }} options={SHOCKS.map(([n, drop, recover]) => ({ label: n, on: num(shock.drop) === drop, onPress: () => setShock({ drop, recover }) }))} />
        <Range
          label={`Markets fall ${num(shock.drop)}%${num(shock.drop) === 0 ? ' (no downturn)' : ''}`}
          min={0}
          max={50}
          step={5}
          value={num(shock.drop)}
          onChange={(v) => setShock({ drop: v })}
        />
        <Gap />
        <Range
          label={shockWhen === 0 ? 'The year you stop work' : shockWhen < 0 ? `${-shockWhen} years before you stop work` : `${shockWhen} years after you stop work`}
          min={-10}
          max={15}
          value={shockWhen}
          onChange={(v) => setShock({ when: v })}
        />
        <Gap />
        <Range
          label={num(shock.recover) === 0 ? 'No recovery — the loss is permanent' : `Recovers over ${num(shock.recover)} years`}
          min={0}
          max={12}
          value={num(shock.recover)}
          onChange={(v) => setShock({ recover: v })}
        />
        {num(shock.drop) > 0 ? (
          <Verdict kind={earliestTarget === earliestCalm ? 'go' : 'warn'}>
            {earliestCalm == null ? (
              'This target is out of reach even in calm markets.'
            ) : earliestTarget == null ? (
              <>
                <VB>Out of reach before 75.</VB> Without the downturn you could have stopped at {earliestCalm}.
              </>
            ) : earliestTarget === earliestCalm ? (
              <>
                <VB>No change: still {earliestTarget}.</VB> The shock lands where your pots can absorb it.
              </>
            ) : (
              <>
                <VB>
                  {earliestCalm} becomes {earliestTarget}.
                </VB>{' '}
                A {num(shock.drop)}% fall{' '}
                {shockWhen === 0 ? 'the year you stop work' : shockWhen < 0 ? `${-shockWhen} years before you stop` : `${shockWhen} years into retirement`}{' '}
                costs you {earliestTarget - earliestCalm} more years of work.
              </>
            )}
          </Verdict>
        ) : null}
        <Note>
          A fall hits pots and ISAs, not Premium Bonds, final salary pensions or the State Pension. The damage depends far more on when it lands
          than on how big it is: a crash while you're still paying in is bought stock on sale, while the same crash just after you stop work is
          money sold at the bottom to live on. That's sequence risk, and it's the single biggest thing this kind of plan gets wrong.
        </Note>
      </Card>

      <H2>Growth and interest rates</H2>
      <Card>
        <Row>
          <Field label="Pensions, while saving %" value={a.growth} onText={(t) => setA({ growth: num(t, 5) }, true)} />
          <Field label="Investment ISAs %" value={a.isaGrowth} onText={(t) => setA({ isaGrowth: num(t, 5) }, true)} />
        </Row>
        <Row style={{ marginTop: 8 }}>
          <Field label="Cash interest %" value={a.cashRate} onText={(t) => setA({ cashRate: num(t, CASH_RATE) }, true)} />
          <Field label="Invested, once retired %" value={a.drawGrowth} onText={(t) => setA({ drawGrowth: num(t, 4) }, true)} />
        </Row>
        <Gap h={10} />
        <Stat last l={`After ${a.inflation}% inflation`} r={`pensions ${realPct(a.growth, a.inflation)}% · cash ${realPct(num(a.cashRate, CASH_RATE), a.inflation)}%`} />
        <Note>
          These are the defaults; any pot can carry its own rate. Cash keeps its interest rate after you retire and is never hit by the downturn
          slider or the random market runs.
        </Note>
        <Row style={{ marginTop: 8 }}>
          <Field label="Inflation %" value={a.inflation} onText={(t) => setA({ inflation: num(t, 2.5) })} />
          <Field label="Plan to age" value={a.planTo} onText={(t) => setA({ planTo: Math.min(110, num(t, 95)) })} />
        </Row>
        <Row style={{ marginTop: 8 }}>
          <Field label="Premium Bonds prize rate %" value={a.pbRate} onText={(t) => setA({ pbRate: num(t, PB_RATE) })} />
          <View style={st.f} />
        </Row>
        <Switch label="Take income tax off withdrawals" value={a.applyTax} onChange={(v) => setA({ applyTax: v })} />
        <Switch label="Treat 25% of each withdrawal as tax-free cash" value={a.taxFreeCash} onChange={(v) => setA({ taxFreeCash: v })} />
      </Card>

      <H2>Save your plan</H2>
      <SavePlan s={s} onLoad={onLoad} />
    </>
  );
}

function SavePlan({ s, onLoad }: { s: any; onLoad: (plan: any) => void }) {
  const [msg, setMsg] = useState('');
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const json = () => JSON.stringify(snapshot(s), null, 2);

  const share = async () => {
    try {
      const result = await Share.share({ title: `retirement-plan-${new Date().toISOString().slice(0, 10)}.json`, message: json() });
      setMsg(result.action === Share.dismissedAction ? 'Cancelled — nothing shared.' : 'Shared. Saving it into Notes or Files keeps a copy for later.');
    } catch {
      setText(json());
      setOpen(true);
      setMsg("Couldn't open the share sheet. The plan is in the box below — copy it.");
    }
  };
  const copy = async () => {
    const j = json();
    setText(j);
    setOpen(true);
    try {
      await Clipboard.setStringAsync(j);
      setMsg('Copied. Paste it into Notes and keep it somewhere safe.');
    } catch {
      setMsg("Couldn't reach the clipboard — select the text below and copy it.");
    }
  };
  const load = (raw: string) => {
    try {
      onLoad(restore(JSON.parse(raw)));
      setMsg('Plan loaded.');
    } catch {
      setMsg("That text isn't a saved plan.");
    }
  };
  const paste = async () => {
    try {
      const raw = await Clipboard.getStringAsync();
      setText(raw);
      setOpen(true);
      load(raw);
    } catch {
      setOpen(true);
      setMsg("Couldn't read the clipboard — paste into the box below instead.");
    }
  };

  return (
    <Card>
      <P style={{ marginBottom: 12 }}>
        Your plan is kept on this phone only, so it's here when you come back. There's no account and no server, and nothing is sent anywhere. To
        keep a backup or move it to another device, share or copy it as text.
      </P>
      <Row>
        <Btn label="Share a copy" onPress={share} />
        <Btn ghost label="Copy as text" onPress={copy} />
      </Row>
      <Row style={{ marginTop: 8 }}>
        <Btn ghost label="Load from clipboard" onPress={paste} />
      </Row>
      {msg ? <Note style={{ color: C.go }}>{msg}</Note> : null}
      <Details summary="The plan as text — copy, paste, or keep in a note" open={open}>
        <TextInput
          value={text}
          onChangeText={setText}
          multiline
          placeholder="Paste a saved plan here, or press Show current plan."
          placeholderTextColor="#93a1a8"
          accessibilityLabel="Plan as text"
          style={local.planText}
        />
        <Row style={{ marginTop: 8 }}>
          <Btn ghost label="Show current plan" onPress={() => setText(json())} />
          <Btn ghost label="Load pasted plan" onPress={() => load(text)} />
        </Row>
      </Details>
      <Note>The text holds ages, pot values, contributions and your targets — treat it like a bank statement.</Note>
    </Card>
  );
}

const local = StyleSheet.create({
  rung: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 10, paddingVertical: 13, paddingHorizontal: 14, marginBottom: 8 },
  rungOn: { borderColor: C.go, borderLeftWidth: 4, paddingLeft: 11 },
  rungTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  rungName: { fontSize: 15, fontWeight: '600', color: C.ink },
  rungMo: { fontSize: 13, lineHeight: 18, color: C.soft },
  rungBig: { fontFamily: SERIF, fontSize: 30, lineHeight: 32, color: C.ink, fontVariant: ['tabular-nums'] },
  rungSmall: { fontSize: 12.5, color: C.soft, marginTop: 2 },
  chartCard: { paddingTop: 14, paddingRight: 6, paddingBottom: 6, paddingLeft: 0 },
  inset: { paddingHorizontal: 14, paddingBottom: 8 },
  strong: { fontSize: 15, fontWeight: '700', color: C.ink },
  addHalf: { flexGrow: 1, flexBasis: '45%' },
  planText: { minHeight: 110, maxHeight: 220, padding: 10, borderWidth: 1, borderColor: C.line, borderRadius: 8, fontFamily: 'monospace', fontSize: 12, color: C.ink, marginTop: 6, textAlignVertical: 'top', backgroundColor: C.field },
});
