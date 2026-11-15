import { incomeTax } from './tax';
import { UK_RULES, minimumPensionAge } from './ukRules';

export interface Inputs {
  currentAge: number;
  retirementAge: number;
  /** Age the money needs to last until. */
  planToAge: number;
  currentPot: number;
  salary: number;
  /** Gross contribution as % of salary, including tax relief. */
  employeePct: number;
  employerPct: number;
  /** Nominal yearly rates, in %. */
  growthPct: number;
  chargesPct: number;
  inflationPct: number;
  salaryGrowthPct: number;
  /** Growth while drawing the pot down, usually lower-risk than before retirement. */
  retirementGrowthPct: number;
  takeTaxFreeCash: boolean;
  includeStatePension: boolean;
  statePensionAge: number;
  statePensionAnnual: number;
}

export interface YearRow {
  age: number;
  /** Pot at the start of the year, in today's money. */
  pot: number;
  contributions: number;
  drawdown: number;
  statePension: number;
  phase: 'saving' | 'retired';
}

export interface Projection {
  potAtRetirement: number;
  taxFreeCash: number;
  /** Level yearly withdrawal that empties the pot at planToAge. */
  drawdownIncome: number;
  /** Before and after State Pension starts, in today's money. */
  grossIncomeBeforeStatePension: number;
  grossIncomeWithStatePension: number;
  netIncomeBeforeStatePension: number;
  netIncomeWithStatePension: number;
  statePension: number;
  totalContributions: number;
  rows: YearRow[];
  warnings: string[];
}

/** Convert a nominal rate to a real (after-inflation) rate. */
export function realRate(nominalPct: number, inflationPct: number): number {
  return (1 + nominalPct / 100) / (1 + inflationPct / 100) - 1;
}

/** Level start-of-year payment that exhausts `pot` over `years` at rate `r`. */
export function levelWithdrawal(pot: number, r: number, years: number): number {
  if (years <= 0 || pot <= 0) return 0;
  if (Math.abs(r) < 1e-9) return pot / years;
  const endOfYear = (pot * r) / (1 - Math.pow(1 + r, -years));
  return endOfYear / (1 + r);
}

/** Everything is projected in today's money: growth and salary rises are net of inflation. */
export function project(input: Inputs, currentYear = new Date().getFullYear()): Projection {
  const warnings: string[] = [];
  const currentAge = Math.floor(input.currentAge);
  const retirementAge = Math.max(currentAge, Math.floor(input.retirementAge));
  const planToAge = Math.max(retirementAge + 1, Math.floor(input.planToAge));

  const rSaving = realRate(input.growthPct - input.chargesPct, input.inflationPct);
  const rRetired = realRate(input.retirementGrowthPct - input.chargesPct, input.inflationPct);
  const rSalary = realRate(input.salaryGrowthPct, input.inflationPct);
  const contributionRate = (input.employeePct + input.employerPct) / 100;

  const rows: YearRow[] = [];
  let pot = Math.max(0, input.currentPot);
  let salary = Math.max(0, input.salary);
  let totalContributions = 0;
  let overAllowance = false;

  for (let age = currentAge; age < retirementAge; age++) {
    const contributions = salary * contributionRate;
    if (contributions > UK_RULES.annualAllowance) overAllowance = true;
    rows.push({ age, pot, contributions, drawdown: 0, statePension: 0, phase: 'saving' });
    // Contributions arrive through the year, so they earn roughly half a year's growth.
    pot = pot * (1 + rSaving) + contributions * (1 + rSaving / 2);
    totalContributions += contributions;
    salary *= 1 + rSalary;
  }

  const potAtRetirement = pot;
  const taxFreeCash = input.takeTaxFreeCash
    ? Math.min(potAtRetirement * UK_RULES.taxFreeFraction, UK_RULES.lumpSumAllowance)
    : 0;
  const drawdownPot = potAtRetirement - taxFreeCash;
  const drawdownIncome = levelWithdrawal(drawdownPot, rRetired, planToAge - retirementAge);
  const statePension = input.includeStatePension ? Math.max(0, input.statePensionAnnual) : 0;

  pot = drawdownPot;
  for (let age = retirementAge; age < planToAge; age++) {
    const sp = age >= input.statePensionAge ? statePension : 0;
    rows.push({ age, pot, contributions: 0, drawdown: drawdownIncome, statePension: sp, phase: 'retired' });
    pot = Math.max(0, (pot - drawdownIncome) * (1 + rRetired));
  }

  // If tax-free cash isn't taken up front, a quarter of each withdrawal is tax-free instead.
  const taxableShare = input.takeTaxFreeCash ? 1 : 1 - UK_RULES.taxFreeFraction;
  const net = (sp: number) => drawdownIncome + sp - incomeTax(drawdownIncome * taxableShare + sp);

  if (overAllowance) {
    warnings.push(
      `Contributions go above the £${UK_RULES.annualAllowance.toLocaleString('en-GB')} annual allowance in some years, so part may not get tax relief.`,
    );
  }
  const minAge = minimumPensionAge(currentAge, retirementAge, currentYear);
  if (retirementAge < minAge) {
    warnings.push(`You can't normally take a private pension before age ${minAge}.`);
  }
  if (input.includeStatePension && input.statePensionAge > retirementAge) {
    const gap = input.statePensionAge - retirementAge;
    warnings.push(
      `Your State Pension starts at ${input.statePensionAge}, so income is lower for the first ${gap === 1 ? 'year' : `${gap} years`} of retirement.`,
    );
  }

  return {
    potAtRetirement,
    taxFreeCash,
    drawdownIncome,
    grossIncomeBeforeStatePension: drawdownIncome,
    grossIncomeWithStatePension: drawdownIncome + statePension,
    netIncomeBeforeStatePension: net(0),
    netIncomeWithStatePension: net(statePension),
    statePension,
    totalContributions,
    rows,
    warnings,
  };
}
