import { NRB, RLS, RNRB, SP_FULL, gbp, num } from '../model/model';
import { Card, Field, Gap, H3, Note, P, Row, Seg, Stat, Sub, Switch } from '../ui/kit';
import type { TabProps } from './types';

const R = { retireAt: null };

export function LaterTab({ s, d, set }: TabProps) {
  const { couple, later, standard, a } = s;
  const { run, eqLoanAtEnd, propAtEnd, estate, bandsAvailable, ihtDue, singleTarget } = d;
  const setDeath = (patch: any) => set({ later: { ...later, death: { ...later.death, ...patch } }, ...R });
  const setCare = (patch: any) => set({ later: { ...later, care: { ...later.care, ...patch } }, ...R });
  const setEquity = (patch: any) => set({ later: { ...later, equity: { ...later.equity, ...patch } }, ...R });

  return (
    <>
      <H3>The parts nobody wants to model</H3>
      <Sub>Each of these changes the answer more than most of the dials on the other tabs.</Sub>

      <H3>If one of you dies first</H3>
      <Card>
        {!couple ? (
          <P>This only applies to a two-person household. Switch to "me and a partner" on the Plan tab.</P>
        ) : (
          <>
            <Switch label="Model a death during retirement" value={later.death.on} onChange={(v) => setDeath({ on: v })} />
            {later.death.on ? (
              <>
                <Seg
                  style={{ marginTop: 8 }}
                  options={[
                    { label: 'Partner dies', on: num(later.death.idx) === 1, onPress: () => setDeath({ idx: 1 }) },
                    { label: 'I die', on: num(later.death.idx) === 0, onPress: () => setDeath({ idx: 0 }) },
                  ]}
                />
                <Row>
                  <Field label="At their age" value={later.death.age} onText={(t) => setDeath({ age: t })} />
                  <Field label="Survivor's DB pension %" value={later.death.survivorPct} onText={(t) => setDeath({ survivorPct: t })} />
                </Row>
                <Gap />
                <Stat l="Household target drops to" r={`${gbp(singleTarget / 12)}/mo`} />
                <Stat last l="State Pension lost" r={`${gbp(SP_FULL / 12)}/mo`} />
              </>
            ) : null}
            <Note>
              The pots pass to the survivor, but one State Pension stops entirely and a final salary pension typically drops to half. Costs don't
              halve — a one-person household needs about {Math.round((RLS[standard].one / RLS[standard].two) * 100)}% of what two need at this
              standard, not 50%. That gap is why the survivor is usually the one who runs short.
            </Note>
          </>
        )}
      </Card>

      <H3>Care in later life</H3>
      <Card>
        <Switch label="Set aside for care costs" value={later.care.on} onChange={(v) => setCare({ on: v })} />
        {later.care.on ? (
          <>
            <Row style={{ marginTop: 8 }}>
              <Field label="From age" value={later.care.fromAge} onText={(t) => setCare({ fromAge: t })} />
              <Field label="For years" value={later.care.years} onText={(t) => setCare({ years: t })} />
              <Field label="Cost a year" value={later.care.cost} onText={(t) => setCare({ cost: t })} />
            </Row>
            <Gap />
            <Stat last l="Total set aside" r={gbp(num(later.care.cost) * num(later.care.years))} />
          </>
        ) : null}
        <Note>
          A residential place runs well beyond {gbp(50000)} a year and a nursing place more; care at home a few hours a day is far less. Roughly
          one person in four needs none of it and one in ten faces years of it, which is why it belongs in a plan as a contingency rather than a
          forecast. Local authority help in England only starts once capital falls below about £23,250, and your home counts once you're in
          residential care permanently and no partner still lives there.
        </Note>
      </Card>

      <H3>Equity release</H3>
      <Card>
        <Switch label="Take a lifetime mortgage" value={later.equity.on} onChange={(v) => setEquity({ on: v })} />
        {later.equity.on ? (
          <>
            <Row style={{ marginTop: 8 }}>
              <Field label="Amount" value={later.equity.amount} onText={(t) => setEquity({ amount: t })} />
              <Field label="At age" value={later.equity.age} onText={(t) => setEquity({ age: t })} />
              <Field label="Rate %" value={later.equity.rate} onText={(t) => setEquity({ rate: t })} />
            </Row>
            <Gap />
            <Stat l="Cash now" r={gbp(num(later.equity.amount))} />
            <Stat l={`Owed by ${a.planTo}`} r={gbp(eqLoanAtEnd)} />
            <Stat last l="Multiple of what you borrowed" r={`${(eqLoanAtEnd / Math.max(1, num(later.equity.amount))).toFixed(1)}×`} />
          </>
        ) : null}
        <Note>
          Nothing is repaid while you live there; the interest rolls up and compounds. At 6.5% the debt doubles about every eleven years, so
          borrowing in your sixties can consume most of the house by your nineties. Modern plans carry a no-negative-equity guarantee, so it
          can't exceed the sale price — but it can take all of it. Downsizing usually costs far less if moving is bearable.
        </Note>
      </Card>

      <H3>What's left behind</H3>
      <Card>
        <Switch label="Leaving the home to children or grandchildren" value={later.leaveHome} onChange={(v) => set({ later: { ...later, leaveHome: v } })} />
        <Gap />
        <Stat l={`Pots left at ${a.planTo}`} r={gbp(run.endPots || 0)} />
        <Stat l="Property" r={gbp(propAtEnd)} />
        {later.equity.on ? <Stat l="Less the lifetime mortgage" r={`−${gbp(eqLoanAtEnd)}`} /> : null}
        <Stat l="Estate" r={gbp(estate)} />
        <Stat l="Tax-free bands" r={gbp(bandsAvailable)} />
        <Stat l="Inheritance tax at 40%" r={gbp(ihtDue)} />
        <Stat last l="They receive" r={gbp(Math.max(0, estate - ihtDue))} />
        <Note>
          From 6 April 2027 unused pension pots count as part of your estate, which is the change that pulls a lot of ordinary households into
          inheritance tax for the first time. Bands: {gbp(NRB)} each, plus {gbp(RNRB)} each when the home passes to direct descendants, tapering
          away above a £2m estate. A couple's unused bands transfer, so the figures above double for two of you. Anything left to a spouse or to
          charity is exempt, and gifts survive seven years — none of which is modelled here.
        </Note>
      </Card>
    </>
  );
}
