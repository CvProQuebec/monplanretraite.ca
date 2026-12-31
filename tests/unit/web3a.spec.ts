import { describe, expect, it } from 'vitest';
import { computeTaxYear, approxMTR, annualAmount, rateFraction } from '@/services/tax/TaxEngine';

const base = { age: 65, ordinaryIncome: 50000 };
describe('WEB-3A', () => {
  it('F-075: treats an omitted optional pension like zero', () => {
    expect(computeTaxYear(base)).toEqual(computeTaxYear({ ...base, eligiblePensionIncome: 0 }));
  });
  it('F-076: counts pension once using the current tax result', () => {
    const out = computeTaxYear({ ...base, eligiblePensionIncome: 12000 });
    expect(out.taxableFederal).toBe(62000);
    expect(out.taxableQuebec).toBe(62000);
    expect(out.netIncome).toBeCloseTo(62000 - out.totalTax, 8);
  });
  it('converts monthly dollars and percentage points exactly once', () => {
    expect(annualAmount(1000, 'monthly')).toBe(annualAmount(12000, 'annual'));
    expect(rateFraction(12, 'percent')).toBe(rateFraction(0.12, 'fraction'));
    expect(() => rateFraction(12, 'fraction')).toThrow();
  });
  it.each([NaN, Infinity, -1, null, '12000'])('rejects invalid pension %s', value => {
    expect(() => computeTaxYear({ ...base, eligiblePensionIncome: value as number })).toThrow();
  });
  it('rejects missing mandatory income and overflow', () => {
    expect(() => computeTaxYear({ ordinaryIncome: undefined as never })).toThrow();
    expect(() => computeTaxYear({ ordinaryIncome: Number.MAX_VALUE, cpp: Number.MAX_VALUE })).toThrow();
    expect(Number.isFinite(computeTaxYear({ ordinaryIncome: 0 }).netIncome)).toBe(true);
  });
  it('expresses the marginal rate as a fraction of annual dollars', () => {
    const out = approxMTR(base, 100);
    expect(out.marginalRate * 100).toBeCloseTo(out.withDelta.totalTax - out.base.totalTax);
    expect(() => approxMTR(base, 0)).toThrow();
  });
});

it('does not turn unknown annual income into zero tax in the domain adapter', async () => {
  const { RetirementDomainAdapter } = await import('@/domain/retirement/RetirementDomainAdapter');
  const engine = RetirementDomainAdapter.taxEngine;
  expect(() => engine.computeAnnualTax({ age: 65 })).toThrow();
  expect(engine.computeAnnualTax(base).totalTax).toBe(computeTaxYear(base).totalTax);
});
