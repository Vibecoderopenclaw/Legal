import assert from 'node:assert/strict';
import { test } from 'node:test';
import { defaultPlan, derive, restore, snapshot } from './derive';
import { SP_FULL, earliest, grow, incomeTax, project, solveWithdrawal } from './model';

const near = (a: number, b: number, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);

const flat = { growth: 0, drawGrowth: 0, inflation: 0, planTo: 90, applyTax: false, taxFreeCash: false, pbRate: 0, vol: 12, isaGrowth: 0, cashRate: 0 };
const person = (over = {}) => ({ id: 'p1', age: 60, sp: false, spAmount: SP_FULL, spAge: 67, nmpa: 55, ...over });
const pot = (over = {}) => ({ id: 'a', owner: 'p1', kind: 'dc', value: 0, monthly: 0, ...over });

test('income tax bands', () => {
  assert.equal(incomeTax(12_570), 0);
  near(incomeTax(30_000), 3_486);
  near(incomeTax(50_270), 7_540);
  near(incomeTax(100_000), 27_432);
  // personal allowance fully tapered away by £125,140
  near(incomeTax(125_140), 42_516);
  near(incomeTax(150_000), 42_516 + (150_000 - 125_140) * 0.45);
});

test('withdrawal solver grosses up for tax', () => {
  const w = solveWithdrawal(30_000, 0, 0.25, true);
  near(w - incomeTax(w * 0.75), 30_000, 0.5);
  assert.equal(solveWithdrawal(10_000, 12_000, 0, false), 0);
});

test('no growth, no tax: a pot lasts exactly value / spend years', () => {
  const base = { people: [person()], netTarget: 20_000, a: flat, env: {} };
  // 30 years to fund from 60 to 90
  assert.equal(project({ ...base, pots: [pot({ value: 600_000 })], retireAge: 60 }).ok, true);
  const short = project({ ...base, pots: [pot({ value: 400_000 })], retireAge: 60 });
  assert.equal(short.ok, false);
  assert.equal(short.stepDown, 80);
});

test('pension pots are locked before minimum pension age, savings are not', () => {
  const base = { people: [person({ age: 50, nmpa: 57 })], netTarget: 20_000, a: flat, env: {}, retireAge: 50 };
  const locked = project({ ...base, pots: [pot({ value: 2_000_000 })] });
  assert.equal(locked.stepDown, 50);
  const bridged = project({ ...base, pots: [pot({ value: 2_000_000 }), pot({ id: 'b', kind: 'isa', value: 140_000 })] });
  assert.equal(bridged.ok, true);
});

test('state pension reduces what the pots must pay', () => {
  const base = { people: [person({ sp: true })], pots: [pot({ value: 600_000 })], netTarget: 20_000, a: flat, env: {}, retireAge: 60 };
  const run = project(base);
  near(run.bridgeDraw, 20_000, 1);
  near(run.afterSpDraw, 20_000 - SP_FULL, 1);
});

test('a crash at retirement never makes the earliest age sooner', () => {
  const s = defaultPlan();
  const calm = derive(s);
  const hit = derive({ ...s, shock: { drop: 30, when: 0, recover: 0 } });
  assert.ok(calm.earliestTarget != null);
  assert.ok(hit.earliestTarget == null || hit.earliestTarget >= calm.earliestTarget!);
  assert.equal(hit.earliestCalm, calm.earliestTarget);
});

test('default plan: ladder ages rise with the standard and the chosen age holds', () => {
  const d = derive(defaultPlan());
  const ages = d.ladder.map((r) => r.both ?? 99);
  assert.deepEqual([...ages].sort((x, y) => x - y), ages);
  assert.equal(d.chosen, d.earliestTarget);
  assert.equal(d.run.ok, true);
  assert.equal(project({ people: d.peopleEff, pots: d.potsEff, retireAge: d.chosen - 1, netTarget: d.target, a: defaultPlan().a, env: d.env }).ok, false);
});

test('a partner, salary contributions and top-ups flow through', () => {
  const s = defaultPlan();
  const solo = derive(s);
  const withSalary = derive({ ...s, p1: { ...s.p1, useSalary: true } });
  assert.equal(withSalary.potsEff.find((x) => x.id === 'sal-p1').monthly, (60_000 * 0.1) / 12);
  assert.equal(withSalary.potsEff[0].monthly, 0);
  const couple = derive({ ...s, couple: true });
  assert.equal(couple.hh, 'two');
  assert.ok(couple.target > solo.target);
  const topped = derive({ ...s, p1: { ...s.p1, spAmount: 10_000 }, money: { ...s.money, topUp: { on: true, years: 3, cost: 950 } } });
  near(topped.p1Eff.spAmount, 10_000 + (3 * SP_FULL) / 35);
  assert.equal(topped.topUpCost, 2_850);
});

test('growth projection adds up', () => {
  const g = grow({ people: [person({ age: 40 })], pots: [pot({ value: 10_000, monthly: 100 })], toAge: 50, a: flat, pbLuck: 100 });
  near(g.last.total, 10_000 + 10 * 1_200);
  near(g.last.paidIn, 12_000);
  near(g.last.growth, 0);
});

test('earliest returns null when nothing works by 75', () => {
  assert.equal(earliest({ people: [person({ age: 40 })], pots: [], netTarget: 50_000, a: flat, env: {} }), null);
});

test('a saved plan round-trips', () => {
  const s = { ...defaultPlan(), couple: true, standard: 'relaxed', retireAt: 63, pbLuck: 95 };
  const back = restore(JSON.parse(JSON.stringify(snapshot(s))));
  assert.deepEqual(back, s);
  assert.throws(() => restore({ hello: 1 }));
});
