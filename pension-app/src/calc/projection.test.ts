import assert from 'node:assert/strict';
import { test } from 'node:test';
import { levelWithdrawal, project, realRate, type Inputs } from './projection';
import { incomeTax } from './tax';
import { UK_RULES, defaultStatePensionAge } from './ukRules';

const base: Inputs = {
  currentAge: 40,
  retirementAge: 67,
  planToAge: 95,
  currentPot: 50_000,
  salary: 40_000,
  employeePct: 5,
  employerPct: 3,
  growthPct: 5,
  chargesPct: 0.5,
  inflationPct: 2,
  salaryGrowthPct: 2,
  retirementGrowthPct: 4,
  takeTaxFreeCash: true,
  includeStatePension: true,
  statePensionAge: 67,
  statePensionAnnual: UK_RULES.fullStatePensionAnnual,
};

const near = (a: number, b: number, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);

test('income tax bands', () => {
  assert.equal(incomeTax(12_570), 0);
  near(incomeTax(30_000), 3_486);
  near(incomeTax(50_270), 7_540);
  near(incomeTax(60_000), 11_432);
  // Personal allowance fully tapered away at £125,140.
  near(incomeTax(125_140), 37_700 * 0.2 + (125_140 - 37_700) * 0.4);
  near(incomeTax(150_000), 37_700 * 0.2 + (125_140 - 37_700) * 0.4 + (150_000 - 125_140) * 0.45);
});

test('zero growth, zero inflation is plain arithmetic', () => {
  const p = project({
    ...base,
    growthPct: 0,
    chargesPct: 0,
    inflationPct: 0,
    salaryGrowthPct: 0,
    retirementGrowthPct: 0,
    includeStatePension: false,
  });
  // 27 years of 8% of £40,000 on top of £50,000.
  near(p.potAtRetirement, 50_000 + 27 * 3_200);
  near(p.taxFreeCash, p.potAtRetirement * 0.25);
  near(p.drawdownIncome, (p.potAtRetirement * 0.75) / 28);
  assert.equal(p.rows.length, 95 - 40);
});

test('level withdrawal empties the pot exactly', () => {
  const r = 0.02;
  let pot = 300_000;
  const w = levelWithdrawal(pot, r, 25);
  for (let i = 0; i < 25; i++) pot = (pot - w) * (1 + r);
  near(pot, 0, 1e-6);
});

test('tax-free cash is capped at the lump sum allowance', () => {
  const p = project({ ...base, currentPot: 3_000_000 });
  assert.equal(p.taxFreeCash, UK_RULES.lumpSumAllowance);
});

test('skipping the lump sum makes a quarter of each withdrawal tax-free', () => {
  const p = project({ ...base, takeTaxFreeCash: false, includeStatePension: false });
  near(p.netIncomeBeforeStatePension, p.drawdownIncome - incomeTax(p.drawdownIncome * 0.75));
});

test('state pension only counts from state pension age', () => {
  const p = project({ ...base, retirementAge: 60 });
  assert.equal(p.rows.find((r) => r.age === 66)!.statePension, 0);
  near(p.rows.find((r) => r.age === 67)!.statePension, UK_RULES.fullStatePensionAnnual);
  assert.ok(p.netIncomeWithStatePension > p.netIncomeBeforeStatePension);
});

test('warnings', () => {
  assert.ok(project({ ...base, retirementAge: 50 }).warnings.some((w) => w.includes('before age 57')));
  assert.ok(project({ ...base, salary: 400_000, employeePct: 20 }).warnings.some((w) => w.includes('annual allowance')));
  assert.equal(project(base).warnings.length, 0);
});

test('helpers', () => {
  near(realRate(5, 2), 1.05 / 1.02 - 1, 1e-12);
  assert.equal(defaultStatePensionAge(30), 68);
  assert.equal(defaultStatePensionAge(55), 67);
  assert.equal(defaultStatePensionAge(66), 66);
});

test('already retired: pot is used as-is', () => {
  const p = project({ ...base, currentAge: 67 });
  near(p.potAtRetirement, 50_000);
  assert.equal(p.totalContributions, 0);
});
