import { View } from 'react-native';
import { newId } from '../model/derive';
import { LSA, SP_PER_YEAR, SP_YEAR_COST, gbp, num } from '../model/model';
import { AddBtn, Card, Field, Gap, H3, Note, Row, SmallBtn, Stat, Sub, Switch, st } from '../ui/kit';
import type { TabProps } from './types';

const R = { retireAt: null };

export function MoneyTab({ s, d, set }: TabProps) {
  const { money } = s;
  const { run, chosen, target, topUpYears, topUpCost, p1Eff } = d;
  const setMoney = (patch: any, reset = true) => set({ money: { ...money, ...patch }, ...(reset ? R : {}) });
  const setPart = (patch: any) => setMoney({ partTime: { ...money.partTime, ...patch } });
  const setTop = (patch: any) => setMoney({ topUp: { ...money.topUp, ...patch } });
  const setAnn = (patch: any) => setMoney({ annuity: { ...money.annuity, ...patch } }, false);
  const pot = run.dcAtRetirement || 0;

  return (
    <>
      <H3>Money in and out</H3>
      <Sub>One-off events and income that don't fit the monthly picture, plus the choices you make on the day you stop work.</Sub>

      <H3>Tax-free cash</H3>
      <Card>
        <Switch label="Take the 25% as a lump sum at retirement" value={money.pcls} onChange={(v) => setMoney({ pcls: v })} />
        {money.pcls ? (
          <>
            <Gap />
            <Stat l={`Cash taken at ${chosen}`} r={gbp(run.pclsTaken || 0)} />
            <Stat last l="Left in pensions" r={gbp(pot)} />
          </>
        ) : null}
        <Note>
          Taking it all on day one moves the money into savings where it's reachable at any age and grows outside a pension — useful for
          bridging, worse for inheritance while pensions sit outside your estate. Every later withdrawal is then fully taxable, which the model
          applies. The lifetime cap on tax-free cash is {gbp(LSA)}. Leaving it alone and taking 25% of each withdrawal instead is the default
          here, and is usually the more tax-efficient route.
        </Note>
      </Card>

      <H3>Part-time work</H3>
      <Card>
        <Switch label="Keep earning something after I stop full-time" value={money.partTime.on} onChange={(v) => setPart({ on: v })} />
        {money.partTime.on ? (
          <Row style={{ marginTop: 8 }}>
            <Field label="Earnings a year" value={money.partTime.amount} onText={(t) => setPart({ amount: t })} />
            <Field label="For how many years" value={money.partTime.years} onText={(t) => setPart({ years: t })} />
          </Row>
        ) : null}
        <Note>
          Treated as taxable earned income for you, which means the pots stay untouched for those years — the reason phased retirement moves the
          date so much more than the amount suggests.
        </Note>
      </Card>

      <H3>One-off costs</H3>
      {money.lumps.map((l: any) => {
        const setL = (patch: any) => setMoney({ lumps: money.lumps.map((x: any) => (x.id === l.id ? { ...x, ...patch } : x)) });
        return (
          <View style={st.potcard} key={l.id}>
            <View style={st.pothead}>
              <Field text value={l.name} onText={(t) => setL({ name: t })} style={{ flexBasis: 0, minWidth: 0 }} />
              <SmallBtn label="Remove" onPress={() => setMoney({ lumps: money.lumps.filter((x: any) => x.id !== l.id) })} />
            </View>
            <Row>
              <Field label="Amount" value={l.amount} onText={(t) => setL({ amount: t })} />
              <Field label="At my age" value={l.age} onText={(t) => setL({ age: t })} />
              <Field label="Repeat every" value={l.every} onText={(t) => setL({ every: t })} />
            </Row>
            <Note>{num(l.every) > 0 ? `Every ${num(l.every)} years from ${num(l.age)}.` : 'Once only.'}</Note>
          </View>
        );
      })}
      <AddBtn label="+ Add a one-off cost" onPress={() => setMoney({ lumps: [...money.lumps, { id: newId('l'), name: 'New cost', age: 70, amount: 10000, every: 0 }] })} />
      <Note>Weddings, a deposit for a child, a new roof, a replacement car every few years. Taken out of savings first, then pots.</Note>

      <H3>State Pension top-ups</H3>
      <Card>
        <Switch label="Buy missing National Insurance years" value={money.topUp.on} onChange={(v) => setTop({ on: v })} />
        {money.topUp.on ? (
          <>
            <Row style={{ marginTop: 8 }}>
              <Field label="Years to buy" value={money.topUp.years} onText={(t) => setTop({ years: t })} />
              <Field label="Cost per year" value={money.topUp.cost} onText={(t) => setTop({ cost: t })} />
            </Row>
            <Gap />
            <Stat l="Cost now" r={gbp(topUpCost)} />
            <Stat l="Extra State Pension" r={`${gbp(topUpYears * SP_PER_YEAR)}/yr for life`} />
            <Stat l="Pays for itself in" r={topUpYears > 0 ? `${(num(money.topUp.cost) / SP_PER_YEAR).toFixed(1)} years` : '—'} />
            <Stat last l="Your State Pension becomes" r={`${gbp(p1Eff.spAmount)}/yr`} />
          </>
        ) : null}
        <Note>
          Each full year buys roughly {gbp(SP_PER_YEAR)} a year for life, inflation-linked, for about {gbp(SP_YEAR_COST)} — one of the few
          genuinely outsized returns available, paying back in under three years. Check your record on gov.uk first: some years can't be bought,
          and if you're already on track for the full amount, extra years buy nothing.
        </Note>
      </Card>

      <H3>Annuity or drawdown</H3>
      <Card>
        <Row>
          <Field label="Level annuity rate %" value={money.annuity.level} onText={(t) => setAnn({ level: t })} />
          <Field label="Inflation-linked rate %" value={money.annuity.linked} onText={(t) => setAnn({ linked: t })} />
        </Row>
        <Gap h={10} />
        <Stat l={`Pension pot at ${chosen}`} r={gbp(pot)} />
        <Stat l="Level annuity would pay" r={`${gbp((pot * num(money.annuity.level)) / 100 / 12)}/mo`} />
        <Stat l="Inflation-linked would pay" r={`${gbp((pot * num(money.annuity.linked)) / 100 / 12)}/mo`} />
        <Stat l="Drawdown takes" r={`${gbp((run.bridgeDraw || run.afterSpDraw) / 12)}/mo`} />
        <Stat last l="Your target" r={`${gbp(target / 12)}/mo`} />
        <Note>
          The level rate looks better and isn't: at 2.5% inflation it loses a third of its buying power in fifteen years, and this whole model
          works in today's money. Compare the inflation-linked figure. An annuity removes the risk that you live too long or markets fall at the
          wrong moment, and gives up the pot to your estate — which matters more now pensions fall inside inheritance tax from April 2027. A
          common middle path is annuitising enough to cover essentials and drawing down the rest.
        </Note>
      </Card>
    </>
  );
}
