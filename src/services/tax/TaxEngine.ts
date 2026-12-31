/**
 * TaxEngine — v1 (QC + Federal, 2025 baseline)
 * 100% local, deterministic. Educational approximations (not tax advice).
 *
 * Responsibilities:
 * - Compute annual tax for a household (single or couple simplified later)
 * - Handle: ordinary income, eligible/non-eligible dividends, capital gains inclusion,
 *          basic non-refundable credits (basic, age, pension), OAS clawback, confirmed GIS,
 *          Quebec + Federal brackets
 * - Provide a simple MTR approximation by delta (+$100 ordinary income)
 *
 * Design:
 * - Pure functions, no UI. Consumed by ProjectionEngine/Optimizers.
 */

import {
  policyFor, getBrackets,
  type TaxPolicy,
  type TaxBracket,
  type ProvinceCode
} from './TaxPolicy2025';

export type FilingStatus = 'single' | 'couple'; // v1 focuses on 'single'; couple support can extend later

// Public numeric inputs are annual CAD. Convert monthly amounts at the boundary.
export function annualAmount(value: number, period: 'monthly' | 'annual'): number {
  if (!Number.isFinite(value) || value < 0 || !['monthly', 'annual'].includes(period)) {
    throw new RangeError('Expected a non-negative CAD amount and a period');
  }
  const result = period === 'monthly' ? value * 12 : value;
  if (!Number.isFinite(result)) throw new RangeError('Annual amount out of range');
  return result;
}

export function rateFraction(value: number, unit: 'fraction' | 'percent'): number {
  const rate = unit === 'percent' ? value / 100 : value;
  if (!Number.isFinite(value) || rate < 0 || rate > 1 || !['percent', 'fraction'].includes(unit)) {
    throw new RangeError('Invalid tax bracket rate');
  }
  return rate;
}

function optionalAnnual(value?: number): number {
  return value === undefined ? 0 : annualAmount(value, 'annual');
}

export interface IncomeInputs {
  taxYear?: number;
  // Recorded annual non-taxable supplement only, never infer it from taxable income.
  confirmedGIS?: number;
  spouseNetIncome?: number;
  // Ordinary income (employment, interest, pensions not specially treated below)
  ordinaryIncome: number;

  // Pension eligible for pension credit (approx annual)
  eligiblePensionIncome?: number;

  // CPP/QPP and OAS actual paid in the year (gross before recovery)
  cpp?: number;
  oas?: number;

  // Dividends (CAD)
  eligibleDividends?: number;
  nonEligibleDividends?: number;

  // Capital gains (realized)
  capitalGains?: number;

  // RRSP/RRIF flows (annual net gross)
  rrspWithdrawals?: number; // treated as ordinary income
  rrifWithdrawals?: number; // ordinary

  // Age and province
  age?: number;
  province?: ProvinceCode; // currently only 'QC'

  // Flags / future options
  status?: FilingStatus; // 'single' default
}

export interface TaxResult {
  taxYear: number;
  quebecAbatement: number;
  taxableFederal: number;
  taxableQuebec: number;

  federalTaxBeforeCredits: number;
  quebecTaxBeforeCredits: number;

  nonRefundableCreditsAppliedFed: number;
  nonRefundableCreditsAppliedQc: number;

  federalTaxAfterCredits: number;
  quebecTaxAfterCredits: number;

  oasClawback: number; // recovered from OAS
  gisBenefit: number;  // confirmed annual amount

  totalTax: number;    // fed + qc + oasClawback - gis (GIS reduces net tax effect)
  netIncome: number;   // gross income - totalTax (already includes GIS and recovery)

  breakdown: {
    grossIncome: number;
    ordinary: number;
    eligibleDividends: number;
    nonEligibleDividends: number;
    capitalGainsRealized: number;
    capitalGainsTaxablePortion: number;
    cpp: number;
    oasGross: number;
  };
}

export interface MTRApprox {
  base: TaxResult;
  withDelta: TaxResult;
  marginalRate: number; // (tax(withDelta) - tax(base)) / delta
}



/**
 * Compute federal/provincial (QC) tax on a taxable base using brackets.
 */
/** Independent taxable bases. No credits, abatement, recovery or benefits. */
export function compareTaxBrackets(year: number, federalBase: number, quebecBase: number, netIncome?: number) {
  const { federal, provincial } = getBrackets('QC', year);
  const fed = annualAmount(federalBase, 'annual');
  const qc = annualAmount(quebecBase, 'annual');
  const basicFederal = year === 2027 && netIncome !== undefined
    ? 16879 - 1665 * clamp((annualAmount(netIncome, 'annual') - 186157) / 79046, 0, 1) : undefined;
  return {
    year, scope: 'beforeCredits' as const,
    federal: Math.round(taxFromBrackets(fed, federal) * 100) / 100,
    quebec: Math.round(taxFromBrackets(qc, provincial) * 100) / 100,
    basicFederal, basicQuebec: year === 2027 ? 19549 : undefined
  };
}

function taxFromBrackets(taxable: number, brackets: TaxBracket[]): number {
  let tax = 0;
  let prev = 0;
  for (const b of brackets) {
    const upper = b.upTo;
    const slice = Math.max(0, Math.min(taxable, upper) - prev);
    tax += slice * rateFraction(b.rate, 'fraction');
    prev = upper;
    if (taxable <= upper) break;
  }
  return tax;
}

/**
 * Non-refundable credits application:
 * - Computes credit base * creditRate; limited by tax (cannot create refund)
 */
function applyNonRefundableCredits(
  taxBefore: number,
  creditBase: number,
  creditRate: number
): { creditApplied: number; taxAfter: number } {
  const credit = creditBase * creditRate;
  const applied = Math.min(credit, Math.max(0, taxBefore));
  return { creditApplied: applied, taxAfter: Math.max(0, taxBefore - applied) };
}

function clamp(x: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, x));
}

/**
 * Build taxable incomes per system (federal/provincial) including gross-ups/partial inclusion rules.
 */
function buildTaxableAmounts(input: IncomeInputs, policy: TaxPolicy): {
  grossIncome: number;
  ordinary: number;
  eligibleDivGrossed: number;
  nonEligibleDivGrossed: number;
  capGainsTaxable: number;
  cpp: number;
  oas: number;
} {
  const p = policy;
  const ordinary = annualAmount(input.ordinaryIncome, 'annual')
    + optionalAnnual(input.rrspWithdrawals)
    + optionalAnnual(input.rrifWithdrawals)
    + optionalAnnual(input.eligiblePensionIncome);

  const cpp = optionalAnnual(input.cpp);
  const oas = optionalAnnual(input.oas);

  const eligDiv = optionalAnnual(input.eligibleDividends);
  const nonEligDiv = optionalAnnual(input.nonEligibleDividends);

  const eligGrossed = eligDiv * (1 + p.dividends.eligible.grossUp);
  const nonEligGrossed = nonEligDiv * (1 + p.dividends.nonEligible.grossUp);

  const capG = optionalAnnual(input.capitalGains);
  const capGTaxable = capG * p.capitalGainsInclusion;

  const grossIncome =
    ordinary + eligDiv + nonEligDiv + capG + cpp + oas;

  return {
    grossIncome,
    ordinary,
    eligibleDivGrossed: eligGrossed,
    nonEligibleDivGrossed: nonEligGrossed,
    capGainsTaxable: capGTaxable,
    cpp,
    oas
  };
}

/**
 * Compute non-refundable credit base (federal or QC) using policy amounts.
 * v1: basic personal + age amount (if 65+) + pension amount (if eligible)
 * Phase-out logic for age amount kept simple: reduce if income beyond a threshold.
 */
function computeCreditBase(
  taxableForCredits: number,
  age: number,
  eligiblePensionIncome: number | undefined,
  which: 'federal' | 'qc',
  policy: TaxPolicy, spouseNet?: number
): number {
  const c = policy.credits;
  const senior = age !== undefined && age >= 65;
  const pension = eligiblePensionIncome ?? 0;
  const historical = policy.year === 2025;
  if (which === 'federal') {
    const lower = historical ? 177882 : 181440;
    const upper = historical ? 253414 : 258482;
    const minimum = historical ? 14538 : 14829;
    const basic = c.basicPersonalFederal - (c.basicPersonalFederal-minimum)
      * clamp((taxableForCredits-lower)/(upper-lower),0,1);
    const reduction = Math.max(0,taxableForCredits-(historical?45522:46432))*0.15;
    return basic + (senior ? Math.max(0,c.ageAmountFederal-reduction) : 0)
      + Math.min(pension,c.pensionAmountFederal);
  }
  // Only this person's age and eligible pension, with no interspousal transfer.
  if (spouseNet === undefined) return c.basicPersonalQuebec;
  const family = taxableForCredits + spouseNet;
  const amount = (senior ? c.ageAmountQuebec : 0) + Math.min(pension*1.25,c.pensionAmountQuebec);
  return c.basicPersonalQuebec + Math.max(0,amount - Math.max(0,family-(historical?42090:42955))*0.1875);
}

/**
 * Dividend tax credits (simplified): applied AFTER gross-up. Credits reduce tax payable.
 */
function computeDividendCredits(
  eligibleGrossed: number,
  nonEligibleGrossed: number, policy: TaxPolicy
): { federal: number; qc: number } {
  const d = policy.dividends;
  const fed = eligibleGrossed * d.eligible.fedCredit + nonEligibleGrossed * d.nonEligible.fedCredit;
  const qc = eligibleGrossed * d.eligible.qcCredit + nonEligibleGrossed * d.nonEligible.qcCredit;
  return { federal: fed, qc };
}

/**
 * OAS clawback (recovery): 15% of income over threshold, limited to OAS amount.
 * Uses 'net income for OAS' proxy = ordinary + grossed dividends + taxable CG + CPP + OAS.
 */
function computeOasClawback(
  policy: TaxPolicy,
  taxableComponents: ReturnType<typeof buildTaxableAmounts>
): number {
  const oasParams = policy.oas;
  const oasIncomeProxy =
    taxableComponents.ordinary +
    taxableComponents.eligibleDivGrossed +
    taxableComponents.nonEligibleDivGrossed +
    taxableComponents.capGainsTaxable +
    taxableComponents.cpp +
    taxableComponents.oas;

  if (oasIncomeProxy <= oasParams.recoveryStart) return 0;
  const excess = oasIncomeProxy - oasParams.recoveryStart;
  const recover = excess * oasParams.recoveryRate;
  return Math.min(recover, taxableComponents.oas); // cannot recover more than OAS received
}

/**
 * Compute full tax result for the year for a single filer in QC.
 * Couple support to extend later (splitting etc.).
 */
export function computeTaxYear(input: IncomeInputs): TaxResult {
  const policy = policyFor(input.taxYear);
  const age = input.age === undefined ? 0 : input.age;
  if (!Number.isFinite(age) || age < 0) throw new RangeError('Invalid age');
  const spouse = input.status === 'couple' ? input.spouseNetIncome : 0;
  if (spouse !== undefined) annualAmount(spouse,'annual');
  const province = input.province ?? 'QC';

  if (province !== 'QC') {
    throw new Error('Only QC policy is configured in v1.');
  }

  const comp = buildTaxableAmounts(input, policy);

  // Taxable income (federal/provincial) base:
  const taxableFed =
    comp.ordinary + comp.eligibleDivGrossed + comp.nonEligibleDivGrossed + comp.capGainsTaxable + comp.cpp + comp.oas;
  const taxableQc =
    comp.ordinary + comp.eligibleDivGrossed + comp.nonEligibleDivGrossed + comp.capGainsTaxable + comp.cpp + comp.oas;

  // Bracket taxes
  const federalBefore = taxFromBrackets(taxableFed, policy.federalBrackets);
  const quebecBefore = taxFromBrackets(taxableQc, policy.quebecBrackets);

  // Non-refundable credits bases and application
  const creditBaseFed = computeCreditBase(taxableFed, age, input.eligiblePensionIncome, 'federal', policy);
  const creditBaseQc = computeCreditBase(taxableQc, age, input.eligiblePensionIncome, 'qc', policy, spouse);

  const crFed = applyNonRefundableCredits(federalBefore, creditBaseFed, policy.credits.federalCreditRate);
  const crQc = applyNonRefundableCredits(quebecBefore, creditBaseQc, policy.credits.quebecCreditRate);

  // Dividend credits reduce tax further (post non-refundable credits)
  const divCred = computeDividendCredits(comp.eligibleDivGrossed, comp.nonEligibleDivGrossed, policy);

  const federalBasic = Math.max(0, crFed.taxAfter - divCred.federal);
  const quebecAbatement = federalBasic * 0.165;
  const federalAfter = federalBasic - quebecAbatement;
  const quebecAfter = Math.max(0, crQc.taxAfter - divCred.qc);

  // OAS clawback
  const oasClawback = computeOasClawback(policy,comp);

  const gis = optionalAnnual(input.confirmedGIS);
  if (gis > 0 && (age < 65 || comp.oas <= 0)) throw new RangeError('GIS requires OAS and age 65+');

  const totalTax = federalAfter + quebecAfter + oasClawback - gis;

  // The gross amount already includes eligible pensions and both withdrawals.
  const netIncome = comp.grossIncome - totalTax;
  if (![taxableFed, taxableQc, totalTax, netIncome].every(Number.isFinite)) {
    throw new RangeError('Non-finite annual result');
  }

  return {
    taxYear: policy.year, quebecAbatement,
    taxableFederal: taxableFed,
    taxableQuebec: taxableQc,
    federalTaxBeforeCredits: federalBefore,
    quebecTaxBeforeCredits: quebecBefore,
    nonRefundableCreditsAppliedFed: crFed.creditApplied,
    nonRefundableCreditsAppliedQc: crQc.creditApplied,
    federalTaxAfterCredits: federalAfter,
    quebecTaxAfterCredits: quebecAfter,
    oasClawback,
    gisBenefit: gis,
    totalTax,
    netIncome,
    breakdown: {
      grossIncome: comp.grossIncome,
      ordinary: comp.ordinary,
      eligibleDividends: input.eligibleDividends || 0,
      nonEligibleDividends: input.nonEligibleDividends || 0,
      capitalGainsRealized: input.capitalGains || 0,
      capitalGainsTaxablePortion: comp.capGainsTaxable,
      cpp: comp.cpp,
      oasGross: comp.oas
    }
  };
}

/**
 * Approximate MTR by adding +delta to ordinary income and recomputing taxes.
 */
export function approxMTR(input: IncomeInputs, delta: number = 100): MTRApprox {
  if (!Number.isFinite(delta) || delta <= 0 || input.ordinaryIncome + delta === input.ordinaryIncome) {
    throw new RangeError('Expected a positive annual increment');
  }
  const base = computeTaxYear(input);
  const withDelta = computeTaxYear({
    ...input,
    ordinaryIncome: input.ordinaryIncome + delta
  });
  const dTax = withDelta.totalTax - base.totalTax;
  if (!Number.isFinite(dTax / delta)) throw new RangeError('Invalid marginal rate');
  return {
    base,
    withDelta,
    marginalRate: dTax / delta
  };
}
