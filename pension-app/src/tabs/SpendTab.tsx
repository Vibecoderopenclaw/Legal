import { Text, View } from 'react-native';
import { newId } from '../model/derive';
import { EXTRAS, HOLIDAYS, LABEL, RLS, gbp, num } from '../model/model';
import { AddBtn, Card, Details, Field, Gap, H3, Note, Range, Row, Seg, Select, SmallBtn, Stat, Sub, Switch, st } from '../ui/kit';
import type { TabProps } from './types';

const R = { retireAt: null };
const signed = (v: number) => `${v >= 0 ? '+' : '−'}${gbp(Math.abs(v))}`;
const kwh = (v: number) => Math.round(v).toLocaleString('en-GB');

export function SpendTab({ s, d, set }: TabProps) {
  const { couple, standard, ls, home, solar, a, p1 } = s;
  const { hh, cost, bench, holidaySpend, carRuns, carsSpend, heat, subsSpend, extrasSpend, lsTarget, sol, mPayMonthly, mortgageEndAge, chosen } = d;

  const setLs = (patch: any, reset = true) => set({ ls: { ...ls, ...patch }, ...(reset ? R : {}) });
  const setHome = (patch: any, reset = true) => set({ home: { ...home, ...patch }, ...(reset ? R : {}) });
  const setSolar = (patch: any) => set({ solar: { ...solar, ...patch }, ...R });
  const setHeating = (patch: any) => setLs({ heating: { ...ls.heating, ...patch } });

  return (
    <>
      <H3>Build your own cost of living</H3>
      <Sub>The benchmark is a national average basket. Swap in what you'll actually spend — everything here feeds straight back into your retirement date.</Sub>

      <Card style={{ paddingVertical: 6 }}>
        <Switch label="Use my spending plan instead of the plain benchmark" value={ls.on} onChange={(v) => setLs({ on: v })} />
      </Card>

      <Card style={{ marginTop: 10 }}>
        <Stat l={`${LABEL[standard]} benchmark, ${couple ? 'two people' : 'one person'}`} r={gbp(cost(RLS[standard][hh]))} />
        <Stat l="Holidays" r={signed(holidaySpend - bench.holidays)} />
        <Stat l={`Cars (${ls.cars.length})`} r={signed(carsSpend - bench.cars)} />
        <Stat l="Heating" r={signed(heat.chosen - bench.heating)} />
        <Stat l="Subscriptions" r={signed(subsSpend - bench.subs)} />
        <Stat l="Extras" r={`+${gbp(extrasSpend)}`} />
        <Stat strong last={!solar.on} l="Your target" r={`${gbp(lsTarget / 12)}/mo · ${gbp(lsTarget)}/yr`} />
        {solar.on ? <Stat last l="Less solar and battery" r={`−${gbp(sol.total / 12)}/mo`} /> : null}
      </Card>

      <H3>Holidays</H3>
      <Card>
        <Row>
          <Select wide value={ls.holidayId} options={HOLIDAYS.map((h) => ({ value: h.id, label: h.name }))} onChange={(v) => setLs({ holidayId: v, holidayAmt: null })} />
        </Row>
        <Row style={{ marginTop: 8 }}>
          <Field label="Spend a year" value={Math.round(holidaySpend)} onText={(t) => setLs({ holidayAmt: t })} />
          <Field label="Benchmark assumes" value={Math.round(bench.holidays)} readOnly />
        </Row>
        <Note>
          Choosing None strips holidays out of the benchmark entirely, which is a real saving of {gbp(bench.holidays)} a year at this standard.
        </Note>
      </Card>

      <H3>Cars</H3>
      {ls.cars.map((c: any, i: number) => {
        const r = carRuns[i] ?? { energy: 0, fromSolar: 0, kwh: 0, total: 0 };
        const setCar = (patch: any) => setLs({ cars: ls.cars.map((x: any) => (x.id === c.id ? { ...x, ...patch } : x)) });
        return (
          <View style={st.potcard} key={c.id}>
            <View style={st.pothead}>
              <Text style={{ fontSize: 15, fontWeight: '700' }}>Car {i + 1}</Text>
              <SmallBtn label="Remove" onPress={() => setLs({ cars: ls.cars.filter((x: any) => x.id !== c.id) })} />
            </View>
            <Row>
              <Select
                label="Type"
                value={c.type}
                options={[
                  { value: 'petrol', label: 'Petrol or diesel' },
                  { value: 'ev', label: 'Electric' },
                ]}
                onChange={(v) => setCar({ type: v })}
              />
              <Field label="Miles a year" value={c.miles} onText={(t) => setCar({ miles: t })} />
            </Row>
            <Row style={{ marginTop: 8 }}>
              {c.type === 'ev' ? (
                <Field label="Miles per kWh" value={c.eff} onText={(t) => setCar({ eff: t })} />
              ) : (
                <>
                  <Field label="mpg" value={c.mpg} onText={(t) => setCar({ mpg: t })} />
                  <Field label="Fuel £/litre" value={c.fuelP} onText={(t) => setCar({ fuelP: t })} />
                </>
              )}
              <Field label="Tax, insurance, servicing" value={c.fixed} onText={(t) => setCar({ fixed: t })} />
            </Row>
            <Gap h={10} />
            <Stat l="Fuel or charging" r={`${gbp(r.energy)}/yr`} />
            {c.type === 'ev' && solar.on ? <Stat l="Charged from your own roof" r={`${kwh(r.fromSolar)} of ${kwh(r.kwh)} kWh`} /> : null}
            <Stat last l="Total to run" r={`${gbp(r.total)}/yr`} />
          </View>
        );
      })}
      <AddBtn
        label="+ Add a car"
        onPress={() => setLs({ cars: [...ls.cars, { id: newId('c'), type: 'ev', miles: 6000, mpg: 42, fuelP: 1.42, eff: 3.5, fixed: 2200 }] })}
      />
      <Note>
        An EV charged on a cheap night rate costs roughly a third of petrol per mile. With solar on, daytime charging uses surplus that would
        otherwise be exported, so it's priced at the export rate you'd have been paid — the honest cost, not free.
      </Note>

      <H3>Home, rent and mortgage</H3>
      <Card>
        <Switch label="Include housing costs" value={home.on} onChange={(v) => setHome({ on: v })} />
        {home.on ? (
          <>
            <Switch label="I rent rather than own" value={home.renting} onChange={(v) => setHome({ renting: v })} />
            {home.renting ? (
              <>
                <Row>
                  <Field label="Rent a month" value={home.rent} onText={(t) => setHome({ rent: t })} />
                  <Field label="Paying until age" value={home.rentUntil} placeholder="0 for life" onText={(t) => setHome({ rentUntil: t })} />
                </Row>
                <Gap />
                <Stat last l="Rent on top of the target" r={`${gbp(num(home.rent) * 12)}/yr`} />
                <Note>
                  Rent never ends and rises with prices, so it's added for life unless you set an age. This is the single biggest difference
                  between two otherwise identical plans — the benchmark figures assume you own outright, and renting through retirement can add
                  more to the pot you need than every other choice in this tool combined. Put 0 in the age box for life.
                </Note>
              </>
            ) : null}
            <Row style={{ marginTop: 8 }}>
              <Field label="Property value" value={home.value} onText={(t) => setHome({ value: t }, false)} />
              <Field label="Mortgage left" value={home.mortgage} onText={(t) => setHome({ mortgage: t })} />
            </Row>
            <Row style={{ marginTop: 8 }}>
              <Field label="Years left" value={home.years} onText={(t) => setHome({ years: t })} />
              <Field label="Interest rate %" value={home.rate} onText={(t) => setHome({ rate: t })} />
              <Field label="House price growth %" value={home.growth} onText={(t) => setHome({ growth: t }, false)} />
            </Row>
            <Gap h={10} />
            <Stat l="Monthly payment" r={gbp(mPayMonthly)} />
            <Stat l="Paid off at age" r={mortgageEndAge} />
            <Stat last={!(mortgageEndAge > chosen && mPayMonthly > 0)} l="Equity today" r={gbp(Math.max(0, num(home.value) - num(home.mortgage)))} />
            {mortgageEndAge > chosen && mPayMonthly > 0 ? (
              <Stat last l={`Still owing when you stop at ${chosen}`} r={gbp(d.balanceAfter(Math.max(0, chosen - p1.age)))} />
            ) : null}
            <Switch style={{ marginTop: 6 }} label="Plan to downsize and release some equity" value={home.downsize} onChange={(v) => setHome({ downsize: v })} />
            {home.downsize ? (
              <>
                <Row>
                  <Field label="At age" value={home.dsAge} onText={(t) => setHome({ dsAge: t })} />
                  <Field label="Release % of value" value={home.releasePct} onText={(t) => setHome({ releasePct: t }, false)} />
                  <Field label="Moving costs %" value={home.fees} onText={(t) => setHome({ fees: t }, false)} />
                </Row>
                <Gap h={10} />
                <Stat l={`House worth at ${num(home.dsAge)}`} r={gbp(d.dsValue)} />
                <Stat last l="Cash freed up" r={gbp(d.dsNet)} />
              </>
            ) : null}
            <Note>
              The living standards assume you own outright, so any mortgage running past the day you stop work is added on top of the target —
              and since the payment is fixed in cash terms, its bite shrinks a little each year as prices rise around it. Downsizing sells up,
              clears whatever is left on the mortgage, and drops the rest into savings. House price growth is shown against inflation, so 3% with
              2.5% inflation is barely a real gain. Not counted as income otherwise: your home is somewhere to live, not a pension, until you
              actually sell it.
            </Note>
          </>
        ) : null}
      </Card>

      <H3>Solar and battery</H3>
      <Card>
        <Switch label="Count solar and battery savings against my bills" value={solar.on} onChange={(v) => setSolar({ on: v })} />
        {solar.on ? (
          <>
            <Row style={{ marginTop: 8 }}>
              <Field label="Array size kWp" value={solar.kwp} onText={(t) => setSolar({ kwp: t })} />
              <Field label="Battery size kWh" value={solar.batt} onText={(t) => setSolar({ batt: t })} />
            </Row>
            <Row style={{ marginTop: 8 }}>
              <Field label="Import p/kWh" value={solar.importP} onText={(t) => setSolar({ importP: t })} />
              <Field label="Export p/kWh" value={solar.exportP} onText={(t) => setSolar({ exportP: t })} />
              <Field label="Off-peak p/kWh" value={solar.offpeakP} onText={(t) => setSolar({ offpeakP: t })} />
            </Row>
            <Switch label="Charge the battery on a cheap night rate" value={solar.offpeak} onChange={(v) => setSolar({ offpeak: v })} />
            <Gap h={10} />
            <Stat l="Generated a year" r={`${kwh(sol.gen)} kWh`} />
            <Stat l={`Used at home (${Math.round(sol.self * 100)}%)`} r={gbp(sol.used)} />
            <Stat l="Exported" r={gbp(sol.sold)} />
            {sol.arb > 0 ? <Stat l="Cheap-rate charging" r={gbp(sol.arb)} /> : null}
            <Stat l="Off your bills" r={`${gbp(sol.total)} a year`} />
            <Stat last l="Income you no longer need" r={`${gbp(sol.total / 12)} a month`} />
            <Note>
              The bill saving is taken off the income you need, so it moves your retirement date the same way a bigger pot would. Output falls
              about half a percent a year as the panels age. Not modelled: the install cost, replacing an inverter or battery after 10 to 15
              years, or the fact that you can only use what your house actually draws — if your day-time usage is low, treat the self-use share
              as optimistic. Selling up and moving ends the saving.
            </Note>
          </>
        ) : null}
      </Card>

      <H3>Heating</H3>
      <Card>
        <Seg
          style={{ marginBottom: 10 }}
          options={[
            { label: 'Gas boiler', on: ls.heating.type === 'gas', onPress: () => setHeating({ type: 'gas' }) },
            { label: 'Heat pump', on: ls.heating.type === 'hp', onPress: () => setHeating({ type: 'hp' }) },
          ]}
        />
        <Row>
          <Field label="Heat needed kWh/yr" value={ls.heating.demand} onText={(t) => setHeating({ demand: t })} />
          <Field label="Gas p/kWh" value={ls.heating.gasP} onText={(t) => setHeating({ gasP: t })} />
        </Row>
        <Row style={{ marginTop: 8 }}>
          <Field label="Boiler efficiency %" value={ls.heating.boiler} onText={(t) => setHeating({ boiler: t })} />
          <Field label="Heat pump SCOP" value={ls.heating.scop} onText={(t) => setHeating({ scop: t })} />
        </Row>
        <Gap h={10} />
        <Stat l="Gas boiler" r={`${gbp(heat.gas)}/yr`} />
        <Stat l={`Heat pump at ${num(solar.importP, 26)}p`} r={`${gbp(heat.hp)}/yr`} />
        <Stat last l="Difference" r={heat.hp < heat.gas ? `heat pump saves ${gbp(heat.gas - heat.hp)}` : `heat pump costs ${gbp(heat.hp - heat.gas)} more`} />
        <Note>
          This is the sum that decides it: gas divided by boiler efficiency against electricity divided by SCOP. At {num(solar.importP, 26)}p
          electricity and {num(ls.heating.gasP, 6.5)}p gas they land close together, so the answer turns on the SCOP you actually achieve and
          whether you're on a heat pump tariff. Solar barely helps in midwinter, so no solar saving is credited here.
        </Note>
      </Card>

      <H3>Subscriptions</H3>
      <Card>
        {ls.subs.map((x: any) => {
          const setSub = (patch: any) => setLs({ subs: ls.subs.map((y: any) => (y.id === x.id ? { ...y, ...patch } : y)) });
          return (
            <Row key={x.id} style={{ marginBottom: 8, alignItems: 'center' }}>
              <Field text value={x.name} onText={(t) => setSub({ name: t })} style={{ flexGrow: 2, flexBasis: 140 }} />
              <Field value={x.pm} onText={(t) => setSub({ pm: t })} style={{ flexBasis: 70, minWidth: 64 }} />
              <SmallBtn label="Remove" onPress={() => setLs({ subs: ls.subs.filter((y: any) => y.id !== x.id) })} />
            </Row>
          );
        })}
        <AddBtn label="+ Add a subscription" onPress={() => setLs({ subs: [...ls.subs, { id: newId('s'), name: 'New subscription', pm: 10 }] })} />
        <Gap h={10} />
        <Stat last l="Total" r={`${gbp(subsSpend / 12)}/mo · ${gbp(subsSpend)}/yr`} />
      </Card>

      <H3>Extras</H3>
      <Card>
        {EXTRAS.map((x) => (
          <View key={x.id} style={{ marginBottom: 12 }}>
            <Range
              label={`${x.name} — ${gbp(num(ls.extras[x.id]))} a year`}
              min={0}
              max={x.max}
              step={250}
              value={num(ls.extras[x.id])}
              onChange={(v) => setLs({ extras: { ...ls.extras, [x.id]: v } })}
            />
          </View>
        ))}
        <Note>These sit on top of the benchmark rather than replacing part of it, so only add what the national average basket wouldn't already stretch to.</Note>
      </Card>

      <Details summary="What the benchmark already includes">
        <Note>
          At the {LABEL[standard].toLowerCase()} standard for {couple ? 'two people' : 'one person'}, the basket assumes roughly {gbp(bench.holidays)}{' '}
          of holidays, {bench.cars > 0 ? `${gbp(bench.cars)} of car running costs` : 'no car at all'}, {gbp(bench.heating)} of heating and{' '}
          {gbp(bench.subs)} of subscriptions, alongside food, clothing, council tax, water, insurance, social life and household goods. Those
          splits are estimates of how the published totals divide up, not official line items — the published figure is the total. Housing costs
          are excluded throughout, which is what the home section above handles.
        </Note>
      </Details>
    </>
  );
}
