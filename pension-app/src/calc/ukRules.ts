/**
 * UK pension and income tax figures for the 2026/27 tax year
 * (England, Wales and Northern Ireland; Scottish income tax bands differ).
 * Review every April.
 */
export const UK_RULES = {
  taxYear: '2026/27',

  /** Full new State Pension: £241.30 a week. */
  fullStatePensionAnnual: 241.3 * 52,

  /** Most people can pay in this much a year with tax relief. */
  annualAllowance: 60_000,

  /** Lump sum allowance: the cap on tax-free cash across all pensions. */
  lumpSumAllowance: 268_275,
  taxFreeFraction: 0.25,

  /** Normal minimum pension age rises from 55 to 57 on 6 April 2028. */
  minPensionAgeNow: 55,
  minPensionAgeFrom2028: 57,

  personalAllowance: 12_570,
  personalAllowanceTaperStart: 100_000,
  basicRateBand: 37_700,
  additionalRateThreshold: 125_140,
  basicRate: 0.2,
  higherRate: 0.4,
  additionalRate: 0.45,
} as const;

/**
 * Approximate State Pension age from current age, as legislated in 2026:
 * 66 for those already there, 67 for most, 68 for people born after April 1977.
 * The exact age depends on date of birth, so the app lets the user override it.
 */
export function defaultStatePensionAge(currentAge: number): number {
  if (currentAge >= 66) return 66;
  if (currentAge <= 49) return 68;
  return 67;
}

/** Earliest age a private pension can normally be accessed. */
export function minimumPensionAge(currentAge: number, retirementAge: number, currentYear: number): number {
  const retirementYear = currentYear + Math.max(0, retirementAge - currentAge);
  return retirementYear >= 2028 ? UK_RULES.minPensionAgeFrom2028 : UK_RULES.minPensionAgeNow;
}
