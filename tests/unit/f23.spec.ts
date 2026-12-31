import { it, expect } from 'vitest';
import { compareTaxBrackets as compare } from '@/services/tax/TaxEngine';
import { policyFor } from '@/services/tax/TaxPolicy2025';

it.each([
  [60044,.14,.205], [120088,.205,.26], [186157,.26,.29], [265203,.29,.33],
  [56055,.14,.19], [112105,.19,.24], [136410,.24,.2575]
])('checks both sides of %i', (threshold, before, after) => {
  const key = [56055,112105,136410].includes(threshold) ? 'quebec' : 'federal';
  const value = (n:number) => compare(2027,n,n)[key];
  expect(value(threshold)-value(threshold-100)).toBeCloseTo(before*100,8);
  expect(value(threshold+100)-value(threshold)).toBeCloseTo(after*100,8);
});
it('separates bases, net income and incomplete policy', () => {
  expect(compare(2027,10000,0)).toMatchObject({federal:1400,quebec:0,basicQuebec:19549,basicFederal:undefined});
  expect(compare(2027,0,0,186157).basicFederal).toBe(16879);
  expect(compare(2027,0,0,225680).basicFederal).toBe(16046.5);
  expect(compare(2027,0,0,265203).basicFederal).toBe(15214);
  expect(()=>policyFor(2027)).toThrow();
  expect(()=>compare(2028,0,0)).toThrow();
  expect(()=>compare(2027,-1,0)).toThrow();
  expect(()=>compare(2027,0,NaN)).toThrow();
});
