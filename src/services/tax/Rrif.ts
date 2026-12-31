import { RRIF_MIN_FACTORS } from './TaxPolicy2025';

// Standard post-1992 RRIF. Age in completed years at January 1.
// The age election applies for the life of this fund.
export function rrifRate(age: number): number {
  if (!Number.isInteger(age) || age < 0) throw new RangeError('RRIF age');
  return age < 71 ? 1 / (90 - age) : RRIF_MIN_FACTORS[Math.min(age, 95)];
}

export function minimumRrif(balance: number, age: number, opened = false, electedAge?: number): number {
  if (!Number.isFinite(balance) || balance < 0) throw new RangeError('RRIF balance');
  const basis = electedAge ?? age;
  const rate = rrifRate(basis);
  if (opened) return 0;
  const cents = Math.round(balance * 100);
  if (!Number.isSafeInteger(cents)) throw new RangeError('RRIF amount');
  const amount = basis < 71 ? cents / (90 - basis) : cents * Math.round(rate * 10000) / 10000;
  return Math.min(balance, Math.round(amount) / 100);
}
