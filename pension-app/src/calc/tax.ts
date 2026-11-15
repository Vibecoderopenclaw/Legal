import { UK_RULES } from './ukRules';

/** Income tax on a year's taxable income (rest-of-UK bands, no National Insurance: pensions don't attract it). */
export function incomeTax(grossIncome: number): number {
  const r = UK_RULES;
  const gross = Math.max(0, grossIncome);
  const taper = Math.max(0, gross - r.personalAllowanceTaperStart) / 2;
  const allowance = Math.max(0, r.personalAllowance - taper);
  const taxable = Math.max(0, gross - allowance);

  const basic = Math.min(taxable, r.basicRateBand);
  const higher = Math.min(Math.max(0, taxable - r.basicRateBand), r.additionalRateThreshold - r.basicRateBand);
  const additional = Math.max(0, taxable - r.additionalRateThreshold);

  return basic * r.basicRate + higher * r.higherRate + additional * r.additionalRate;
}

export function netOfTax(grossIncome: number): number {
  return grossIncome - incomeTax(grossIncome);
}
