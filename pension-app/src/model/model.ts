/**
 * The retirement model. Everything is in today's money: growth is applied net of
 * inflation and contributions are assumed to rise with inflation.
 *
 * Plan data arrives straight from text inputs, so fields may be numbers or strings;
 * `num()` is used wherever a value is read.
 */

/* ---------------------------------- data --------------------------------- */

// Pensions UK (formerly PLSA) Retirement Living Standards, June 2026 update.
// After tax, outside London, excludes rent and mortgage.
export const RLS: Record<string, { one: number; two: number; blurb: string; mid?: boolean }> = {
  minimum: { one: 13900, two: 22500, blurb: 'The essentials. No car, one UK holiday.' },
  steady: { one: 23300, two: 34000, mid: true, blurb: 'A small car, a trip abroad every other year.' },
  moderate: { one: 32700, two: 45400, blurb: 'A car, two weeks in Europe, eating out.' },
  relaxed: { one: 39100, two: 54100, mid: true, blurb: 'Most of comfortable, without the newest car.' },
  comfortable: { one: 45400, two: 62700, blurb: 'Long-haul travel, newer car, help for family.' },
  luxury: { one: 68100, two: 94100, mid: true, blurb: 'Business class, a second place, no daily ceiling.' },
};
export const ORDER = ['minimum', 'steady', 'moderate', 'relaxed', 'comfortable', 'luxury'];
export const LABEL: Record<string, string> = {
  minimum: 'Minimum',
  steady: 'Steady',
  moderate: 'Moderate',
  relaxed: 'Relaxed',
  comfortable: 'Comfortable',
  luxury: 'Luxury',
};

export const SP_FULL = 12548; // full new State Pension 2026/27 (£241.30 a week)
export const TAX = { pa: 12570, basic: 50270, higher: 125140 };
export const LSA = 268275; // most tax-free cash you can take across all pensions
export const NRB = 325000; // inheritance tax nil-rate band
export const RNRB = 175000; // residence nil-rate band
export const ANNUAL_ALLOWANCE = 60000;
export const SP_YEAR_COST = 950; // buying a missing National Insurance year, class 3
export const SP_PER_YEAR = SP_FULL / 35;
export const THIS_YEAR = new Date().getFullYear();
export const PB_CAP = 50000; // most Premium Bonds one person can hold
export const PB_RATE = 4.35; // NS&I prize fund rate, September 2026 draw onwards
export const CASH_RATE = 4.0; // a reasonable easy-access or cash ISA rate, editable
export const SOLAR_DEGRADE = 0.005; // panels lose about half a percent a year

/* --------------------------------- helpers -------------------------------- */

export const num = (v: any, d = 0): number => (v === '' || v === null || v === undefined || isNaN(Number(v)) ? d : Number(v));
export const gbp = (n: number): string => {
  const r = Math.round(n);
  return (r < 0 ? '−£' : '£') + Math.abs(r).toLocaleString('en-GB');
};

export const autoSpa = (age: number): number => {
  const born = THIS_YEAR - age;
  if (born <= 1960) return 66;
  if (born < 1978) return 67;
  return 68;
};
// Normal minimum pension age rises from 55 to 57 on 6 April 2028
export const autoNmpa = (age: number): number => (THIS_YEAR - age + 55 < 2028 ? 55 : 57);

export function incomeTax(gross: number): number {
  let pa = TAX.pa;
  if (gross > 100000) pa = Math.max(0, TAX.pa - (gross - 100000) / 2);
  const t = Math.max(0, gross - pa);
  const basicBand = TAX.basic - TAX.pa;
  // The additional rate starts at £125,140 of taxable income, so the higher band runs from the top of the basic band to there.
  const higherBand = TAX.higher - basicBand;
  let tax = Math.min(t, basicBand) * 0.2;
  if (t > basicBand) tax += Math.min(t - basicBand, higherBand) * 0.4;
  if (t > basicBand + higherBand) tax += (t - basicBand - higherBand) * 0.45;
  return tax;
}

export function solveWithdrawal(need: number, guaranteed: number, taxFree: number, applyTax: boolean): number {
  const net = (w: number) => {
    const taxable = guaranteed + w * (1 - taxFree);
    return guaranteed + w - (applyTax ? incomeTax(taxable) : 0);
  };
  if (net(0) >= need) return 0;
  let lo = 0;
  let hi = 500000;
  for (let i = 0; i < 34; i++) {
    const mid = (lo + hi) / 2;
    if (net(mid) < need) lo = mid;
    else hi = mid;
  }
  return hi;
}

export function bandOf(annualNet: number, hh: string): string {
  if (annualNet >= (RLS.comfortable as any)[hh] - 1) return 'Comfortable';
  if (annualNet >= (RLS.moderate as any)[hh] - 1) return 'Moderate';
  if (annualNet >= (RLS.minimum as any)[hh] - 1) return 'Minimum';
  return 'below Minimum';
}

// Annual bill saving from a solar array and battery, in today's money
export function solarSaving(s: any, kwhPerKwp: number) {
  if (!s || !s.on) return { total: 0, gen: 0, self: 0, used: 0, sold: 0, arb: 0 };
  const gen = num(s.kwp) * kwhPerKwp;
  const self = Math.min(0.85, 0.3 + 0.075 * num(s.batt)); // share used in the house
  const used = gen * self * (num(s.importP) / 100);
  const sold = gen * (1 - self) * (num(s.exportP) / 100);
  // 220 nights of cheap-rate charging
  const arb = s.offpeak && num(s.batt) > 0 ? (num(s.batt) * 0.9 * 220 * Math.max(0, num(s.importP) - num(s.offpeakP))) / 100 : 0;
  return { total: used + sold + arb, gen, self, used, sold, arb };
}

const hasOwnRate = (x: any) => x.rate !== undefined && x.rate !== null && x.rate !== '';

// Value-weighted nominal rate across one person's pots of a kind, honouring any pot's own rate
function bucketNominal(pots: any[], ownerId: string, kind: string, base: number): number {
  let w = 0;
  let acc = 0;
  pots
    .filter((x) => x.owner === ownerId && x.kind === kind)
    .forEach((x) => {
      const wt = Math.max(0, num(x.value)) + Math.max(0, num(x.monthly)) * 60 + 1;
      const own = hasOwnRate(x) ? num(x.rate) : base;
      acc += wt * own;
      w += wt;
    });
  return w ? acc / w : base;
}

export const potNominal = (x: any, a: any): number => {
  if (hasOwnRate(x)) return num(x.rate);
  if (x.kind === 'dc') return a.growth;
  if (x.kind === 'isa') return num(a.isaGrowth, a.growth);
  if (x.kind === 'cash') return num(a.cashRate, CASH_RATE);
  if (x.kind === 'pb') return num(a.pbRate, PB_RATE);
  return 0;
};

// Each pot on its own, from today to a given age — for the per-pot growth charts
export function growPots({ pots, startAge, toAge, a, pbLuck }: any) {
  const list: any[] = pots.filter((x: any) => x.kind !== 'db' && x.id !== 'topup');
  const vals = list.map((x) => Math.max(0, num(x.value)));
  const rates = list.map((x) => {
    const nom = x.kind === 'pb' ? potNominal(x, a) * (num(pbLuck, 100) / 100) : potNominal(x, a);
    return (1 + nom / 100) / (1 + a.inflation / 100) - 1;
  });
  const rows: any[] = [];
  const push = (age: number) => {
    const r: any = { age };
    list.forEach((x, k) => {
      r[x.id] = vals[k];
    });
    rows.push(r);
  };
  push(startAge);
  for (let y = 0; y < Math.max(0, toAge - startAge); y++) {
    list.forEach((x, k) => {
      const c = num(x.monthly) * 12;
      vals[k] = vals[k] * (1 + rates[k]) + c * (1 + rates[k] / 2);
      if (x.kind === 'pb') vals[k] = Math.min(PB_CAP, vals[k]);
    });
    push(startAge + y + 1);
  }
  return { rows, list, rates };
}

// Pure accumulation: what the pots look like year by year on the way to a given age
export function grow({ people, pots, toAge, a, pbLuck }: any) {
  const toReal = (n: number) => (1 + n / 100) / (1 + a.inflation / 100) - 1;
  const pbReal = toReal(num(a.pbRate, PB_RATE) * (num(pbLuck, 100) / 100));
  const rDc = people.map((p: any) => toReal(bucketNominal(pots, p.id, 'dc', a.growth)));
  const rIsa = people.map((p: any) => toReal(bucketNominal(pots, p.id, 'isa', num(a.isaGrowth, a.growth))));
  const rCash = people.map((p: any) => toReal(bucketNominal(pots, p.id, 'cash', num(a.cashRate, CASH_RATE))));
  const bal: any[] = people.map((p: any) => {
    let dc = 0;
    let isa = 0;
    let pb = 0;
    let cash = 0;
    pots
      .filter((x: any) => x.owner === p.id)
      .forEach((x: any) => {
        if (x.kind === 'dc') dc += num(x.value);
        if (x.kind === 'isa') isa += num(x.value);
        if (x.kind === 'cash') cash += num(x.value);
        if (x.kind === 'pb') pb += num(x.value);
      });
    if (pb > PB_CAP) {
      cash += pb - PB_CAP;
      pb = PB_CAP;
    }
    return { dc, isa, pb, cash };
  });
  const start = bal.reduce((t, b) => t + b.dc + b.isa + b.pb + b.cash, 0);
  const inPerYear: any[] = people.map((p: any) => {
    const mine = pots.filter((x: any) => x.owner === p.id && x.kind !== 'db');
    const sum = (k: string) => mine.filter((x: any) => x.kind === k).reduce((t: number, x: any) => t + num(x.monthly) * 12, 0);
    return { dc: sum('dc'), isa: sum('isa'), cash: sum('cash'), pb: sum('pb') };
  });
  const perYear = inPerYear.reduce((t, x) => t + x.dc + x.isa + x.cash + x.pb, 0);
  const rows: any[] = [];
  let paidIn = 0;
  let pbPrizes = 0;
  let interest = 0;
  const push = (age: number) => {
    const dc = bal.reduce((t, b) => t + b.dc, 0);
    const isa = bal.reduce((t, b) => t + b.isa, 0);
    const pb = bal.reduce((t, b) => t + b.pb, 0);
    const cash = bal.reduce((t, b) => t + b.cash, 0);
    const total = dc + isa + pb + cash;
    rows.push({ age, dc, isa, pb, cash, total, paidIn, growth: total - start - paidIn, prizes: pbPrizes, interest });
  };
  push(people[0].age);
  for (let y = 0; y < Math.max(0, toAge - people[0].age); y++) {
    people.forEach((p: any, i: number) => {
      const inc = inPerYear[i];
      bal[i].dc = bal[i].dc * (1 + rDc[i]) + inc.dc * (1 + rDc[i] / 2);
      bal[i].isa = bal[i].isa * (1 + rIsa[i]) + inc.isa * (1 + rIsa[i] / 2);
      const earned = bal[i].cash * rCash[i];
      interest += earned;
      bal[i].cash = bal[i].cash + earned + inc.cash * (1 + rCash[i] / 2);
      const prize = bal[i].pb * pbReal;
      pbPrizes += prize;
      const grown = bal[i].pb + prize + inc.pb * (1 + pbReal / 2);
      if (grown > PB_CAP) {
        bal[i].cash += grown - PB_CAP;
        bal[i].pb = PB_CAP;
      } else bal[i].pb = grown;
    });
    paidIn += perYear;
    push(people[0].age + y + 1);
  }
  return { rows, start, perYear, last: rows[rows.length - 1] };
}

// Annual yield for a well-sited, roughly south-facing array, kWh per kWp per year.
// costAdj is a rough steer on local living costs against the UK benchmark, and is editable.
// frozen means the UK State Pension is not uprated once you live there.
export const PLACES = [
  { id: 'sw', name: 'South West England', yield: 1050, costAdj: 0, frozen: false },
  { id: 'se', name: 'South East England', yield: 1000, costAdj: 0, frozen: false },
  { id: 'lon', name: 'London', yield: 980, costAdj: 8, frozen: false },
  { id: 'ee', name: 'East of England', yield: 980, costAdj: 0, frozen: false },
  { id: 'mid', name: 'Midlands', yield: 940, costAdj: 0, frozen: false },
  { id: 'wal', name: 'Wales', yield: 920, costAdj: -3, frozen: false },
  { id: 'yh', name: 'Yorkshire & the Humber', yield: 900, costAdj: -3, frozen: false },
  { id: 'nw', name: 'North West England', yield: 880, costAdj: -3, frozen: false },
  { id: 'ne', name: 'North East England', yield: 870, costAdj: -5, frozen: false },
  { id: 'ni', name: 'Northern Ireland', yield: 880, costAdj: -5, frozen: false },
  { id: 'scs', name: 'Scotland (central/south)', yield: 850, costAdj: -3, frozen: false },
  { id: 'scn', name: 'Scotland (highlands)', yield: 790, costAdj: 0, frozen: false },
  { id: 'ire', name: 'Ireland', yield: 900, costAdj: 5, frozen: false },
  { id: 'frn', name: 'France (north)', yield: 1050, costAdj: -5, frozen: false },
  { id: 'frs', name: 'France (south)', yield: 1300, costAdj: -5, frozen: false },
  { id: 'ita', name: 'Italy', yield: 1350, costAdj: -15, frozen: false },
  { id: 'esp', name: 'Spain', yield: 1550, costAdj: -20, frozen: false },
  { id: 'por', name: 'Portugal', yield: 1550, costAdj: -25, frozen: false },
  { id: 'gre', name: 'Greece or Cyprus', yield: 1500, costAdj: -20, frozen: false },
  { id: 'aus', name: 'Australia', yield: 1450, costAdj: 5, frozen: true },
  { id: 'nzl', name: 'New Zealand', yield: 1300, costAdj: 5, frozen: true },
  { id: 'can', name: 'Canada', yield: 1150, costAdj: 0, frozen: true },
];

// Rough split of what each benchmark already assumes you spend, one-person household.
export const BENCH: Record<string, { holidays: number; cars: number; heating: number; subs: number }> = {
  minimum: { holidays: 600, cars: 0, heating: 900, subs: 300 },
  steady: { holidays: 1500, cars: 1500, heating: 920, subs: 380 },
  moderate: { holidays: 2500, cars: 2900, heating: 950, subs: 480 },
  relaxed: { holidays: 3200, cars: 3500, heating: 975, subs: 540 },
  comfortable: { holidays: 4000, cars: 4200, heating: 1000, subs: 600 },
  luxury: { holidays: 7000, cars: 6000, heating: 1100, subs: 800 },
};
export const HH_FACTOR: Record<string, number> = { holidays: 1.8, cars: 1.4, heating: 1.05, subs: 1.3 };
export const HOLIDAYS = [
  { id: 'none', name: 'None', amount: 0 },
  { id: 'uk', name: 'UK breaks only', amount: 900 },
  { id: 'euro1', name: 'One trip abroad', amount: 2500 },
  { id: 'euro2', name: 'Two trips abroad', amount: 4200 },
  { id: 'long', name: 'Long-haul every year', amount: 7000 },
];
export const EXTRAS = [
  { id: 'pets', name: 'Pets', max: 4000 },
  { id: 'hobbies', name: 'Hobbies, sport, clubs', max: 8000 },
  { id: 'gifts', name: 'Gifts and helping family', max: 12000 },
  { id: 'health', name: 'Private health and dental', max: 8000 },
  { id: 'maintenance', name: 'Home maintenance fund', max: 10000 },
  { id: 'travel', name: 'Second home or travel fund', max: 20000 },
];

export function carCost(car: any, o: any) {
  const fixed = num(car.fixed, 2200);
  const miles = num(car.miles, 7000);
  if (car.type === 'ev') {
    const kwh = miles / num(car.eff, 3.5);
    const fromSolar = Math.min(kwh * 0.45, Math.max(0, o.surplus)); // only what's spare in daylight
    const rest = Math.max(0, kwh - fromSolar);
    const energy = (fromSolar * num(o.exportP, 15) + rest * num(o.chargeP, 7)) / 100;
    return { total: Math.max(0, fixed - 250) + energy, energy, fromSolar, kwh };
  }
  const perMile = (4.546 / num(car.mpg, 42)) * num(car.fuelP, 1.42);
  return { total: fixed + miles * perMile, energy: miles * perMile, fromSolar: 0, kwh: 0 };
}

export function heatCost(h: any, elecP: any) {
  const d = num(h.demand, 11000);
  const gas = (d / Math.max(0.4, num(h.boiler, 85) / 100)) * (num(h.gasP, 6.5) / 100) + 110;
  const hp = (d / Math.max(1.5, num(h.scop, 3.2))) * (num(elecP, 26) / 100);
  return { gas, hp, chosen: h.type === 'hp' ? hp : gas };
}

/* -------------------------------- the model ------------------------------- */

export function project({ people, pots, retireAge, netTarget, a, env, okOnly = false }: any) {
  const E = env || {};
  const solarPa = num(E.solar, 0);
  const frozen = !!E.frozen;
  const sh = E.shock || { drop: 0, when: 0, recover: 0 };
  const mort = E.mortgage || null; // { annual, endAge } — endAge is person 1's age
  const dz = E.downsize || null; // { age, net } — person 1's age, today's money
  const pt = E.partTime || null; // { amount, years } from the day person 1 stops
  const lumps: any[] = E.lumps || []; // [{ age, amount, every }] against person 1's age
  const care = E.care || null; // { fromAge, years, cost }
  const death = E.death || null; // { idx, age, survivorPct, singleTarget }
  const eq = E.equity || null; // { age, amount } lifetime mortgage drawn
  const rent = E.rent || null; // { annual, untilAge } — rises with prices, so flat in real terms
  const seq: number[] | null = E.returns || null; // a random return path, for the odds run
  const usePcls = !!E.pcls; // take the 25% as cash on day one
  const real = (1 + a.growth / 100) / (1 + a.inflation / 100) - 1;
  const drawReal = (1 + a.drawGrowth / 100) / (1 + a.inflation / 100) - 1;
  const hh = people.length === 2 ? 'two' : 'one';
  const taxFree = usePcls ? 0 : a.taxFreeCash ? 0.25 : 0;
  const yearsToRetire = Math.max(0, retireAge - people[0].age);

  const pbReal = (1 + num(a.pbRate, PB_RATE) / 100) / (1 + a.inflation / 100) - 1;
  const toReal = (n: number) => (1 + n / 100) / (1 + a.inflation / 100) - 1;
  const rDc = people.map((p: any) => toReal(bucketNominal(pots, p.id, 'dc', a.growth)));
  const rIsa = people.map((p: any) => toReal(bucketNominal(pots, p.id, 'isa', num(a.isaGrowth, a.growth))));
  const rCash = people.map((p: any) => toReal(bucketNominal(pots, p.id, 'cash', num(a.cashRate, CASH_RATE))));
  const shift = (idx: number, base: number) => (seq ? seq[Math.min(idx, seq.length - 1)] - base : 0);

  const bal: any[] = people.map((p: any) => {
    let dc = 0;
    let isa = 0;
    let pb = 0;
    let cash = 0;
    pots
      .filter((x: any) => x.owner === p.id)
      .forEach((x: any) => {
        if (x.kind === 'dc') dc += num(x.value);
        if (x.kind === 'isa') isa += num(x.value);
        if (x.kind === 'cash') cash += num(x.value);
        if (x.kind === 'pb') pb += num(x.value);
      });
    if (pb > PB_CAP) {
      // over the limit, treat as ordinary cash
      cash += pb - PB_CAP;
      pb = PB_CAP;
    }
    return { dc, isa, pb, cash };
  });
  const sumAll = (b: any) => b.dc + b.isa + b.pb + b.cash;
  const sumCash = (b: any) => b.isa + b.pb + b.cash;

  // Premium Bonds are capped, so prizes above the cap are paid out as cash
  const growPb = (b: any, contrib: number, rate: number) => {
    const grown = b.pb * (1 + rate) + contrib * (1 + rate / 2);
    if (grown > PB_CAP) {
      b.cash += grown - PB_CAP;
      b.pb = PB_CAP;
    } else b.pb = grown;
  };

  const spendLump = (amount: number) => {
    let left = amount;
    ['cash', 'isa', 'pb', 'dc'].forEach((k) =>
      people.forEach((_q: any, i: number) => {
        if (left <= 0) return;
        const t = Math.min(bal[i][k], left);
        bal[i][k] -= t;
        left -= t;
      }),
    );
    return left; // anything it couldn't cover
  };
  const lumpDue = (age: number) =>
    lumps.reduce((sum, l) => {
      const la = num(l.age);
      const ev = num(l.every);
      const hit = age === la || (ev > 0 && age > la && (age - la) % ev === 0);
      return sum + (hit ? num(l.amount) : 0);
    }, 0);

  const rows: any[] = [];

  const shockIdx = num(sh.drop) > 0 ? yearsToRetire + num(sh.when) : -1;
  const rec: number[] = people.map(() => 0);
  let recLeft = 0;
  const marketYear = (idx: number) => {
    if (idx === shockIdx) {
      const d = num(sh.drop) / 100;
      people.forEach((_q: any, i: number) => {
        const lost = (bal[i].dc + bal[i].isa) * d; // cash and bonds aren't hit
        bal[i].dc *= 1 - d;
        bal[i].isa *= 1 - d;
        rec[i] = num(sh.recover) > 0 ? lost / num(sh.recover) : 0;
      });
      recLeft = num(sh.recover);
    } else if (recLeft > 0) {
      people.forEach((_q: any, i: number) => {
        const tot = bal[i].dc + bal[i].isa;
        if (tot > 0) {
          bal[i].dc += rec[i] * (bal[i].dc / tot);
          bal[i].isa += rec[i] * (bal[i].isa / tot);
        }
      });
      recLeft--;
    }
  };

  for (let y = 0; y < yearsToRetire; y++) {
    people.forEach((p: any, i: number) => {
      const mine = pots.filter((x: any) => x.owner === p.id);
      const paid = (k: string) => mine.filter((x: any) => x.kind === k).reduce((s: number, x: any) => s + num(x.monthly) * 12, 0);
      const dcIn = paid('dc');
      const isaIn = paid('isa');
      const cashIn = paid('cash');
      const pbIn = paid('pb');
      const rd = rDc[i] + shift(y, real);
      const ri = rIsa[i] + shift(y, real);
      const rc = rCash[i];
      bal[i].dc = bal[i].dc * (1 + rd) + dcIn * (1 + rd / 2);
      bal[i].isa = bal[i].isa * (1 + ri) + isaIn * (1 + ri / 2);
      bal[i].cash = bal[i].cash * (1 + rc) + cashIn * (1 + rc / 2);
      growPb(bal[i], pbIn, pbReal);
    });
    marketYear(y);
    const ageNow = people[0].age + y + 1;
    if (dz && ageNow === dz.age) bal[0].cash += dz.net;
    if (eq && ageNow === num(eq.age)) bal[0].cash += num(eq.amount);
    const dueNow = lumpDue(ageNow);
    if (dueNow > 0) spendLump(dueNow);
    rows.push({
      age: people[0].age + y + 1,
      phase: 'Saving',
      mine: sumAll(bal[0]),
      total: bal.reduce((s, b) => s + sumAll(b), 0),
      dc: bal.reduce((s, b) => s + b.dc, 0),
      cash: bal.reduce((s, b) => s + sumCash(b), 0),
      state: 0,
      db: 0,
      draw: 0,
      drawDc: 0,
      drawCash: 0,
      net: null,
    });
  }

  let pclsTaken = 0;
  if (usePcls) {
    people.forEach((_q: any, i: number) => {
      const cash = Math.min(bal[i].dc * 0.25, LSA);
      bal[i].dc -= cash;
      bal[i].cash += cash;
      pclsTaken += cash;
    });
  }

  const dcAtRetirement = bal.reduce((t, b) => t + b.dc, 0);
  const isaAtRetirement = bal.reduce((t, b) => t + b.isa, 0);
  const pbAtRetirement = bal.reduce((t, b) => t + b.pb, 0);
  const cashAtRetirement = bal.reduce((t, b) => t + b.cash, 0);
  const potAtRetirement = bal.reduce((s, b) => s + sumAll(b), 0);
  const mineAtRetirement = sumAll(bal[0]);

  let stepDown: number | null = null; // first age the pots can't fund the target
  let year = 0;
  const ageAt = (i: number, y: number) => people[i].age + yearsToRetire + y;
  const done = (y: number) => people.every((_p: any, i: number) => ageAt(i, y) >= a.planTo);
  let bridgeDraw: number | null = null;
  let afterSpDraw: number | null = null;

  const dead: boolean[] = people.map(() => false);

  while (!done(year) && year < 70) {
    const rr = drawReal + shift(yearsToRetire + year, drawReal);
    bal.forEach((b, i) => {
      b.dc *= 1 + rr;
      b.isa *= 1 + rr;
      b.cash *= 1 + rCash[i];
      growPb(b, 0, pbReal);
    });
    marketYear(yearsToRetire + year);
    const yrsFromNow = yearsToRetire + year;
    const ageP1 = ageAt(0, year);
    if (dz && ageP1 === dz.age) bal[0].cash += dz.net;
    if (eq && ageP1 === num(eq.age)) bal[0].cash += num(eq.amount);

    // a death: their pots pass to the survivor, their State Pension stops
    if (death && people.length === 2 && !dead[num(death.idx, 1)] && ageAt(num(death.idx, 1), year) >= num(death.age)) {
      const d = num(death.idx, 1);
      const sv = d === 0 ? 1 : 0;
      bal[sv].dc += bal[d].dc;
      bal[sv].isa += bal[d].isa;
      bal[sv].cash += bal[d].cash;
      const pbSum = bal[sv].pb + bal[d].pb;
      bal[sv].cash += Math.max(0, pbSum - PB_CAP);
      bal[sv].pb = Math.min(PB_CAP, pbSum);
      bal[d] = { dc: 0, isa: 0, pb: 0, cash: 0 };
      dead[d] = true;
    }
    const livingCount = people.filter((_q: any, i: number) => !dead[i]).length || 1;
    const shareY = 1 / livingCount;
    const widowed = dead.some(Boolean);
    const baseTarget = widowed && death && death.singleTarget ? death.singleTarget : netTarget;
    const solarY = solarPa * Math.pow(1 - SOLAR_DEGRADE, yrsFromNow);
    // a mortgage payment is fixed in cash terms, so in today's money it shrinks each year
    const stopsAt = mort ? (dz && dz.age < mort.endAge ? dz.age : mort.endAge) : 0;
    const mortgageCost = mort && mort.annual > 0 && ageP1 < stopsAt ? mort.annual / Math.pow(1 + a.inflation / 100, yrsFromNow) : 0;
    const rentCost = rent && rent.annual > 0 && (!rent.untilAge || ageP1 < rent.untilAge) ? rent.annual : 0;
    const housing = mortgageCost + rentCost;
    const careCost =
      care && num(care.cost) > 0 && ageP1 >= num(care.fromAge) && ageP1 < num(care.fromAge) + num(care.years) ? num(care.cost) : 0;
    const householdNeed = Math.max(0, baseTarget - solarY) + housing + careCost;
    let stateTot = 0;
    let dbTot = 0;
    let drawTot = 0;
    let netTot = 0;
    let short = false;
    let allSp = true;
    let drawDc = 0;
    let drawCash = 0;
    let ptTot = 0;

    const dueThisYear = lumpDue(ageP1);
    if (dueThisYear > 0 && spendLump(dueThisYear) > 1) short = true;

    people.forEach((p: any, i: number) => {
      if (dead[i]) return;
      const age = ageAt(i, year);
      let guaranteed = 0;
      if (pt && i === 0 && year < num(pt.years)) {
        // part-time earnings
        guaranteed += num(pt.amount);
        ptTot += num(pt.amount);
      }
      people.forEach((q: any, j: number) => {
        // survivor's share of a DB pension
        if (!dead[j] || j === i) return;
        pots
          .filter((x: any) => x.owner === q.id && x.kind === 'db')
          .forEach((x: any) => {
            const inh = num(x.value) * (num(death && death.survivorPct, 50) / 100);
            guaranteed += inh;
            dbTot += inh;
          });
      });
      const spAge = p.spAge ?? autoSpa(p.age);
      const spVal = frozen
        ? num(p.spAmount, SP_FULL) / Math.pow(1 + a.inflation / 100, yrsFromNow) // not uprated abroad
        : num(p.spAmount, SP_FULL);
      if (p.sp && age >= spAge) {
        guaranteed += spVal;
        stateTot += spVal;
      } else allSp = false;
      pots
        .filter((x: any) => x.owner === p.id && x.kind === 'db')
        .forEach((x: any) => {
          if (age >= num(x.payAge, 65)) {
            guaranteed += num(x.value);
            dbTot += num(x.value);
          }
        });

      const need = householdNeed * shareY;
      const want = solveWithdrawal(need, guaranteed, taxFree, a.applyTax);

      let drawn = 0;
      if (want > 0) {
        let left = want;
        const take = (b: any, key: string, allowed: boolean) => {
          if (!allowed || left <= 0) return;
          const t = Math.min(b[key], left);
          b[key] -= t;
          left -= t;
          if (key === 'dc') drawDc += t;
          else drawCash += t;
        };
        take(bal[i], 'dc', age >= (p.nmpa ?? autoNmpa(p.age)));
        take(bal[i], 'cash', true);
        take(bal[i], 'isa', true);
        take(bal[i], 'pb', true);
        people.forEach((q: any, j: number) => {
          if (j === i) return;
          take(bal[j], 'cash', true);
          take(bal[j], 'isa', true);
          take(bal[j], 'pb', true);
          take(bal[j], 'dc', ageAt(j, year) >= (q.nmpa ?? autoNmpa(q.age)));
        });
        drawn = want - left;
        if (left > 1) short = true;
      }

      drawTot += drawn;
      const taxable = guaranteed + drawn * (1 - taxFree);
      const netI = guaranteed + drawn - (a.applyTax ? incomeTax(taxable) : 0);
      if (netI > need) bal[i].cash += netI - need; // unspent guaranteed income is saved
      netTot += Math.min(netI, need);
    });

    if (bridgeDraw === null && !allSp) bridgeDraw = drawTot;
    if (afterSpDraw === null && allSp) afterSpDraw = drawTot;

    rows.push({
      age: ageAt(0, year) + 1,
      phase: 'Retired',
      mine: Math.max(0, sumAll(bal[0])),
      total: Math.max(0, bal.reduce((s, b) => s + sumAll(b), 0)),
      dc: Math.max(0, bal.reduce((s, b) => s + b.dc, 0)),
      cash: Math.max(0, bal.reduce((s, b) => s + sumCash(b), 0)),
      state: stateTot,
      db: dbTot,
      draw: drawTot,
      drawDc,
      drawCash,
      housing,
      pt: ptTot,
      need: householdNeed,
      net: netTot,
    });

    if (short && stepDown === null) stepDown = ageAt(0, year);
    if (short && okOnly) break; // the caller only wants to know whether the plan holds
    year++;
  }

  const last = rows[rows.length - 1] || {};
  const atStepDown = stepDown === null ? null : rows.find((r) => r.age === (stepDown as number) + 1);

  return {
    rows,
    ok: stepDown === null,
    stepDown,
    potAtRetirement,
    mineAtRetirement,
    pclsTaken,
    dcAtRetirement,
    isaAtRetirement,
    pbAtRetirement,
    cashAtRetirement,
    endPots: Math.max(0, bal.reduce((t, b) => t + sumAll(b), 0)),
    endDc: Math.max(0, bal.reduce((t, b) => t + b.dc, 0)),
    bridgeDraw: bridgeDraw ?? 0,
    afterSpDraw: afterSpDraw ?? 0,
    fallbackNow: atStepDown ? (atStepDown.net as number) : null, // income right after the pots empty
    fallbackLater: (last.net ?? null) as number | null, // income once all pensions are paying
    hh,
  };
}

// Box-Muller: a normal random number
function randn(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

// How often does this plan survive, across many random market paths?
export function odds({ people, pots, retireAge, netTarget, a, env, runs = 250 }: any) {
  const real = (1 + a.growth / 100) / (1 + a.inflation / 100) - 1;
  const drawReal = (1 + a.drawGrowth / 100) / (1 + a.inflation / 100) - 1;
  const vol = num(a.vol, 12) / 100;
  const toRetire = Math.max(0, retireAge - people[0].age);
  let good = 0;
  const fails: number[] = [];
  for (let r = 0; r < runs; r++) {
    const path: number[] = [];
    for (let y = 0; y < 75; y++) path.push((y < toRetire ? real : drawReal) + randn() * vol);
    const res = project({ people, pots, retireAge, netTarget, a, env: { ...env, returns: path } });
    if (res.ok) good++;
    else fails.push(res.stepDown as number);
  }
  fails.sort((x, y) => x - y);
  return {
    pct: Math.round((100 * good) / runs),
    medianFail: fails.length ? fails[Math.floor(fails.length / 2)] : null,
  };
}

export function earliest({ people, pots, netTarget, a, env }: any): number | null {
  for (let R = people[0].age; R <= 75; R++) {
    if (project({ people, pots, retireAge: R, netTarget, a, env, okOnly: true }).ok) return R;
  }
  return null;
}
