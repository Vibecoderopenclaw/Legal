import {
  BENCH,
  CASH_RATE,
  EXTRAS,
  HH_FACTOR,
  HOLIDAYS,
  NRB,
  ORDER,
  PB_RATE,
  PLACES,
  RLS,
  RNRB,
  SP_FULL,
  SP_PER_YEAR,
  SP_YEAR_COST,
  autoNmpa,
  autoSpa,
  carCost,
  earliest,
  grow,
  growPots,
  heatCost,
  num,
  project,
  solarSaving,
} from './model';

/** The whole plan. Fields come from text inputs, so numbers may be held as strings. */
export type Plan = Record<string, any>;

let uid = 0;
export const newId = (prefix = 'k') => `${prefix}${Date.now().toString(36)}${++uid}`;

export function defaultPlan(): Plan {
  return {
    couple: false,
    p1: { id: 'p1', name: 'You', age: 45, sp: true, spAmount: SP_FULL, spAge: null, nmpa: null, useSalary: false, salary: 60000, ownPct: 5, empPct: 5 },
    p2: { id: 'p2', name: 'Partner', age: 43, sp: true, spAmount: SP_FULL, spAge: null, nmpa: null, useSalary: false, salary: 40000, ownPct: 5, empPct: 5 },
    pots: [{ id: 'k1', owner: 'p1', kind: 'dc', name: 'Workplace pension', value: 120000, monthly: 600, payAge: 65 }],
    standard: 'moderate',
    customMonthly: '',
    retireAt: null,
    a: { growth: 5, drawGrowth: 4, inflation: 2.5, planTo: 95, applyTax: true, taxFreeCash: true, pbRate: PB_RATE, vol: 12, isaGrowth: 5, cashRate: CASH_RATE },
    placeId: 'se',
    costAdj: 0,
    solar: { on: false, kwp: 4, batt: 5, importP: 26, exportP: 15, offpeakP: 7, offpeak: true },
    shock: { drop: 0, when: 0, recover: 5 },
    money: {
      pcls: false,
      partTime: { on: false, amount: 12000, years: 3 },
      lumps: [{ id: 'l1', name: 'Replace the car', age: 68, amount: 18000, every: 8 }],
      topUp: { on: false, years: 0, cost: SP_YEAR_COST },
      annuity: { level: 7.0, linked: 4.6 },
    },
    later: {
      death: { on: false, idx: 1, age: 82, survivorPct: 50 },
      care: { on: false, fromAge: 85, years: 3, cost: 60000 },
      equity: { on: false, age: 75, amount: 60000, rate: 6.5 },
      leaveHome: true,
    },
    growAge: null,
    pbLuck: 80,
    pbOdds: 21000,
    ls: {
      on: false,
      holidayId: 'euro1',
      holidayAmt: null,
      cars: [{ id: 'c1', type: 'petrol', miles: 7000, mpg: 42, fuelP: 1.42, eff: 3.5, fixed: 2200 }],
      heating: { type: 'gas', demand: 11000, boiler: 85, gasP: 6.5, scop: 3.2 },
      subs: [
        { id: 's1', name: 'Streaming', pm: 15 },
        { id: 's2', name: 'Phone and cloud', pm: 20 },
      ],
      extras: { pets: 0, hobbies: 0, gifts: 0, health: 0, maintenance: 0, travel: 0 },
    },
    home: {
      on: false,
      renting: false,
      rent: 1200,
      rentUntil: 0,
      value: 400000,
      mortgage: 100000,
      years: 10,
      rate: 4.5,
      growth: 3,
      downsize: false,
      dsAge: 70,
      releasePct: 25,
      fees: 3,
    },
  };
}

/** What gets written to a saved plan file. */
export function snapshot(s: Plan) {
  const { a, growAge, pbLuck, pbOdds, ...rest } = s;
  return { app: 'uk-retirement-plan', version: 1, savedAt: new Date().toISOString(), ...rest, assumptions: a, growAge, pbLuck, pbOdds };
}

/** Rebuild a plan from a saved file, filling anything missing from the defaults. Throws if it isn't one. */
export function restore(o: any): Plan {
  if (!o || o.app !== 'uk-retirement-plan') throw new Error('not a plan file');
  const d = defaultPlan();
  const merge = (key: string, from = o[key]) => (from && typeof from === 'object' ? { ...d[key], ...from } : d[key]);
  return {
    ...d,
    couple: !!o.couple,
    p1: { ...merge('p1'), id: 'p1' },
    p2: { ...merge('p2'), id: 'p2' },
    pots: Array.isArray(o.pots) ? o.pots.map((x: any) => ({ ...x, id: x.id || newId() })) : d.pots,
    standard: ORDER.includes(o.standard) ? o.standard : d.standard,
    customMonthly: o.customMonthly ?? '',
    retireAt: o.retireAt ?? null,
    a: merge('a', o.assumptions),
    placeId: PLACES.some((x) => x.id === o.placeId) ? o.placeId : d.placeId,
    costAdj: typeof o.costAdj === 'number' ? o.costAdj : d.costAdj,
    solar: merge('solar'),
    shock: merge('shock'),
    home: merge('home'),
    ls: merge('ls'),
    money: merge('money'),
    later: merge('later'),
    growAge: o.growAge ?? null,
    pbLuck: typeof o.pbLuck === 'number' ? o.pbLuck : d.pbLuck,
    pbOdds: typeof o.pbOdds === 'number' ? o.pbOdds : d.pbOdds,
  };
}

export const salaryAnnual = (p: any) => (p.useSalary ? (num(p.salary) * (num(p.ownPct) + num(p.empPct))) / 100 : 0);

/** Everything the screens show, worked out from the plan. */
export function derive(s: Plan) {
  const { couple, p1, p2, pots, standard, customMonthly, a, solar, shock, money, later, ls, home, pbLuck } = s;
  const people = couple ? [p1, p2] : [p1];
  const hh: 'one' | 'two' = couple ? 'two' : 'one';
  const place = PLACES.find((x) => x.id === s.placeId) || PLACES[1];
  const cost = (v: number) => v * (1 + num(s.costAdj) / 100);
  const sol = solarSaving(solar, place.yield);

  // lifestyle spending
  const f = (key: string) => (couple ? HH_FACTOR[key] : 1);
  const bench = {
    holidays: BENCH[standard].holidays * f('holidays'),
    cars: BENCH[standard].cars * f('cars'),
    heating: BENCH[standard].heating * f('heating'),
    subs: BENCH[standard].subs * f('subs'),
  };
  const holidayPreset = HOLIDAYS.find((h) => h.id === ls.holidayId) || HOLIDAYS[2];
  const holidaySpend = ls.holidayAmt != null ? num(ls.holidayAmt) : holidayPreset.amount * (couple ? 1.8 : 1);
  let surplusLeft = solar.on ? sol.gen * (1 - sol.self) : 0;
  const carRuns = ls.cars.map((c: any) => {
    const r = carCost(c, { surplus: surplusLeft, exportP: solar.exportP, chargeP: solar.offpeak ? solar.offpeakP : solar.importP });
    surplusLeft = Math.max(0, surplusLeft - r.fromSolar);
    return { car: c, ...r };
  });
  const carsSpend = carRuns.reduce((t: number, r: any) => t + r.total, 0);
  const heat = heatCost(ls.heating, solar.importP);
  const subsSpend = ls.subs.reduce((t: number, x: any) => t + num(x.pm) * 12, 0);
  const extrasSpend = EXTRAS.reduce((t, x) => t + num(ls.extras[x.id]), 0);
  const lsDelta = holidaySpend - bench.holidays + (carsSpend - bench.cars) + (heat.chosen - bench.heating) + (subsSpend - bench.subs) + extrasSpend;
  const lsTarget = Math.max(0, cost(RLS[standard][hh]) + lsDelta);
  const target = customMonthly !== '' ? num(customMonthly) * 12 : ls.on ? lsTarget : cost(RLS[standard][hh]);

  // mortgage
  const mR = num(home.rate) / 100 / 12;
  const mN = Math.round(num(home.years) * 12);
  const mPayMonthly =
    home.on && num(home.mortgage) > 0 && mN > 0
      ? mR > 0
        ? (num(home.mortgage) * mR) / (1 - Math.pow(1 + mR, -mN))
        : num(home.mortgage) / mN
      : 0;
  const mortgageEndAge = p1.age + num(home.years);
  const balanceAfter = (yrs: number) => {
    if (mPayMonthly <= 0) return 0;
    const m = Math.min(mN, Math.max(0, Math.round(yrs * 12)));
    const fac = Math.pow(1 + mR, m);
    const b = mR > 0 ? num(home.mortgage) * fac - mPayMonthly * ((fac - 1) / mR) : num(home.mortgage) - mPayMonthly * m;
    return Math.max(0, b);
  };
  const propReal = (1 + num(home.growth) / 100) / (1 + a.inflation / 100) - 1;
  const dsYears = Math.max(0, num(home.dsAge) - p1.age);
  const dsValue = num(home.value) * Math.pow(1 + propReal, dsYears);
  const dsNet =
    home.on && home.downsize
      ? Math.max(0, dsValue * (num(home.releasePct) / 100) - dsValue * (num(home.fees) / 100) - balanceAfter(dsYears))
      : 0;

  const mortgageEnv = home.on && mPayMonthly > 0 ? { annual: mPayMonthly * 12, endAge: mortgageEndAge } : null;
  const downsizeEnv = home.on && home.downsize && dsNet > 0 ? { age: num(home.dsAge), net: dsNet } : null;

  const singleTarget = couple ? target * (RLS[standard].one / RLS[standard].two) : target;
  const eqReal = (1 + num(later.equity.rate, 6.5) / 100) / (1 + a.inflation / 100) - 1;
  const eqLoanAtEnd = later.equity.on ? num(later.equity.amount) * Math.pow(1 + eqReal, Math.max(0, a.planTo - num(later.equity.age))) : 0;

  const yearsToEnd = Math.max(0, a.planTo - p1.age);
  const propAtEnd = home.on ? num(home.value) * Math.pow(1 + propReal, yearsToEnd) * (home.downsize ? 1 - num(home.releasePct) / 100 : 1) : 0;

  const env = {
    solar: sol.total,
    frozen: place.frozen,
    shock,
    mortgage: mortgageEnv,
    downsize: downsizeEnv,
    rent: home.on && home.renting && num(home.rent) > 0 ? { annual: num(home.rent) * 12, untilAge: num(home.rentUntil) } : null,
    pcls: money.pcls,
    partTime: money.partTime.on ? { amount: num(money.partTime.amount), years: num(money.partTime.years) } : null,
    lumps: money.lumps,
    care: later.care.on ? { fromAge: num(later.care.fromAge), years: num(later.care.years), cost: num(later.care.cost) } : null,
    death:
      later.death.on && couple
        ? { idx: num(later.death.idx, 1), age: num(later.death.age), survivorPct: num(later.death.survivorPct, 50), singleTarget }
        : null,
    equity: later.equity.on ? { age: num(later.equity.age), amount: num(later.equity.amount) } : null,
  };
  const calm = { ...env, shock: { drop: 0, when: 0, recover: 0 } };

  // salary-based contributions replace the monthly figures on that person's pots
  const topUpYears = money.topUp.on ? num(money.topUp.years) : 0;
  const topUpCost = topUpYears * num(money.topUp.cost, SP_YEAR_COST);

  const potsEff: any[] = [
    ...pots.map((x: any) => {
      const owner = x.owner === 'p1' ? p1 : p2;
      return x.kind === 'dc' && owner && owner.useSalary ? { ...x, monthly: 0 } : x;
    }),
    ...[p1, p2]
      .filter((p) => p.useSalary)
      .map((p) => ({ id: `sal-${p.id}`, owner: p.id, kind: 'dc', name: 'From salary', value: 0, monthly: salaryAnnual(p) / 12, payAge: 65 })),
    ...(topUpCost > 0 ? [{ id: 'topup', owner: 'p1', kind: 'cash', name: 'NI top-up paid', value: -topUpCost, monthly: 0 }] : []),
  ];
  const p1Eff = { ...p1, spAmount: Math.min(SP_FULL, num(p1.spAmount) + topUpYears * SP_PER_YEAR) };
  const peopleEff = couple ? [p1Eff, p2] : [p1Eff];
  const solo = (p: any) => ({ people: [p], pots: potsEff.filter((x) => x.owner === p.id) });

  // growth tab
  const gAge: number = s.growAge ?? Math.min(80, p1.age + 20);
  const growTo = (toAge: number, over: any = {}) => grow({ people: peopleEff, pots: potsEff, toAge, a, pbLuck, ...over });
  const gr = growTo(gAge);
  const pbNow = potsEff.filter((x) => x.kind === 'pb').reduce((t, x) => t + num(x.value), 0);
  const pbPrizeCount = (pbNow / Math.max(1, num(s.pbOdds, 21000))) * 12;
  const pbAverage = (pbNow * num(a.pbRate, PB_RATE)) / 100;

  const ladder = ORDER.map((k) => {
    const usesPlan = ls.on && k === standard;
    const both = earliest({ people: peopleEff, pots: potsEff, netTarget: usesPlan ? lsTarget : cost(RLS[k][hh]), a, env });
    return {
      k,
      both,
      // on your own with the plain benchmark, "me alone" is the same sum as the household one
      mine: couple || usesPlan ? earliest({ ...solo(p1Eff), netTarget: cost(RLS[k].one), a, env }) : both,
      theirs: couple ? earliest({ ...solo(p2), netTarget: cost(RLS[k].one), a, env }) : null,
    };
  });

  const onLadder = customMonthly === '' ? ladder.find((r) => r.k === standard) : null;
  const earliestTarget = onLadder ? onLadder.both : earliest({ people: peopleEff, pots: potsEff, netTarget: target, a, env });
  const earliestCalm = num(shock.drop) > 0 ? earliest({ people: peopleEff, pots: potsEff, netTarget: target, a, env: calm }) : earliestTarget;

  const chosen: number = s.retireAt ?? earliestTarget ?? Math.max(p1.age + 1, 60);
  const run = project({ people: peopleEff, pots: potsEff, retireAge: chosen, netTarget: target, a, env });
  const estate = Math.max(0, (run.endPots || 0) + propAtEnd - eqLoanAtEnd);
  const bandsRaw = (couple ? 2 : 1) * (NRB + (later.leaveHome && propAtEnd > 0 ? RNRB : 0));
  const taper = estate > 2000000 ? (estate - 2000000) / 2 : 0;
  const bandsAvailable = Math.max((couple ? 2 : 1) * NRB, bandsRaw - taper);
  const ihtDue = Math.max(0, estate - bandsAvailable) * 0.4;

  // each pot on its own, from today to the retirement date
  const liveIds = people.map((p: any) => p.id);
  const potLines = growPots({ pots: potsEff.filter((x) => liveIds.includes(x.owner)), startAge: p1.age, toAge: chosen, a, pbLuck });
  const pensionPots = potLines.list.filter((x) => x.kind === 'dc');
  const cashPots = potLines.list.filter((x) => x.kind === 'isa' || x.kind === 'cash' || x.kind === 'pb');
  const lineRows = potLines.rows.map((r) => ({
    ...r,
    _pens: pensionPots.reduce((t, x) => t + (r[x.id] || 0), 0),
    _cash: cashPots.reduce((t, x) => t + (r[x.id] || 0), 0),
  }));

  // retirement broken into its three funding phases
  const nmpa1: number = p1.nmpa ?? autoNmpa(p1.age);
  const spa1: number = p1.spAge ?? autoSpa(p1.age);
  const retiredRows = run.rows.filter((r) => r.phase === 'Retired');
  const sumOver = (from: number, to: number) =>
    retiredRows
      .filter((r) => r.age > from && r.age <= to)
      .reduce(
        (t, r) => ({
          years: t.years + 1,
          dc: t.dc + (r.drawDc || 0),
          cash: t.cash + (r.drawCash || 0),
          state: t.state + (r.state || 0),
          db: t.db + (r.db || 0),
        }),
        { years: 0, dc: 0, cash: 0, state: 0, db: 0 },
      );
  const phase1 = sumOver(chosen, Math.max(chosen, nmpa1)); // before you can touch a pension
  const phase2 = sumOver(Math.max(chosen, nmpa1), Math.max(chosen, nmpa1, spa1));
  const phase3 = sumOver(Math.max(chosen, nmpa1, spa1), a.planTo);
  const atAge = (A: number) => retiredRows.find((r) => r.age === A) || null;

  // monthly income through retirement, by where it comes from
  const incomeRows = retiredRows.map((r) => ({
    age: r.age,
    state: (r.state || 0) / 12,
    db: (r.db || 0) / 12,
    pension: (r.drawDc || 0) / 12,
    cash: (r.drawCash || 0) / 12,
    work: (r.pt || 0) / 12,
    net: (r.net || 0) / 12,
    need: (r.need || 0) / 12,
  }));
  const incFirst = incomeRows[0];
  const incAtSp = incomeRows.find((r) => r.age > spa1);
  const incLowest = incomeRows.reduce<(typeof incomeRows)[number] | null>((lo, r) => (!lo || r.net < lo.net ? r : lo), null);

  // household total against person 1's own savings
  const chartData = run.rows.map((r) => ({ age: r.age, total: r.total, mine: r.mine }));

  // levers
  const realR = (1 + a.growth / 100) / (1 + a.inflation / 100) - 1;
  const yrsToGo = Math.max(0, chosen - p1.age);
  const fvExtra100 = realR === 0 ? 1200 * yrsToGo : 1200 * (((1 + realR) ** yrsToGo - 1) / realR) * (1 + realR / 2);
  const runPlusYear = project({ people: peopleEff, pots: potsEff, retireAge: chosen + 1, netTarget: target, a, env });
  const tierBelow = ORDER[Math.max(0, ORDER.indexOf(standard) - 1)];
  const here = ladder.find((r) => r.k === standard)?.both;
  const lower = ladder.find((r) => r.k === tierBelow)?.both;
  const tierGain = tierBelow === standard || here == null || lower == null ? null : here - lower;

  const spAges = people.map((p: any) => (p.sp ? (p.spAge ?? autoSpa(p.age)) : null)).filter(Boolean) as number[];
  const firstSpAge = spAges.length ? Math.min(...spAges) : null;

  const pbTotals: Record<string, number> = {};
  pots.forEach((x: any) => {
    if (x.kind === 'pb') pbTotals[x.owner] = (pbTotals[x.owner] || 0) + num(x.value);
  });

  // what moves the climb
  const climb = {
    atEarliest: earliestTarget != null ? growTo(earliestTarget).last.total : null,
    plus100: growTo(gAge, { pots: [...potsEff, { id: 'x', owner: 'p1', kind: 'dc', value: 0, monthly: 100 }] }).last.total - gr.last.total,
    growthUp: growTo(gAge, { a: { ...a, growth: num(a.growth) + 1 } }).last.total - gr.last.total,
    growthDown: growTo(gAge, { a: { ...a, growth: num(a.growth) - 1 } }).last.total - gr.last.total,
    fiveMore: growTo(gAge + 5).last.total - gr.last.total,
  };

  return {
    people, hh, place, cost, sol, bench, holidaySpend, carRuns, carsSpend, heat, subsSpend, extrasSpend, lsDelta, lsTarget, target,
    mPayMonthly, mortgageEndAge, balanceAfter, dsValue, dsNet, singleTarget, eqLoanAtEnd, propAtEnd, env,
    potsEff, p1Eff, peopleEff, topUpYears, topUpCost,
    gAge, gr, pbNow, pbPrizeCount, pbAverage, climb,
    ladder, earliestTarget, earliestCalm, chosen, run, estate, bandsAvailable, ihtDue,
    pensionPots, cashPots, lineRows, nmpa1, spa1, retiredRows, phase1, phase2, phase3, atAge,
    incomeRows, incFirst, incAtSp, incLowest, chartData,
    fvExtra100, runPlusYear, tierBelow, tierGain, firstSpAge, pbTotals,
  };
}

export type Derived = ReturnType<typeof derive>;
