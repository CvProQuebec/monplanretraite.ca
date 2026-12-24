export type Language = 'FR' | 'EN';
export type Kind = 'Personnel' | 'Proche' | 'Couple';
export interface Person { first: string; last: string; email: string; language: Language }
export interface Draft {
  kind: Kind;
  buyer: Person;
  holders: [Person, Person];
  included: boolean;
  direct: boolean;
}
export const blank = (language: Language): Person => ({ first: '', last: '', email: '', language });
export const start = (language: Language): Draft => ({
  kind: 'Personnel', buyer: blank(language), included: false, direct: false,
  holders: [blank(language), blank(language)]
});

export function isBuyer(d: Draft, i: number) {
  return i === 0 && (d.kind === 'Personnel' || (d.kind === 'Couple' && d.included));
}

// Build only the active fields. No price, payment status or local database IDs.
export function review(d: Draft) {
  const clean = (p: Person) => ({
    ...p, first: p.first.trim().normalize(), last: p.last.trim().normalize(), email: p.email.trim()
  });
  const buyer = clean(d.buyer);
  const direct = d.kind !== 'Personnel' && d.direct;
  const holders = d.holders.slice(0, d.kind === 'Couple' ? 2 : 1).map((p, i) => {
    const same = isBuyer(d, i);
    const person = same ? buyer : clean(p);
    return {
      first: person.first, last: person.last, language: p.language,
      email: direct && !same ? person.email : buyer.email, same
    };
  });
  return { buyer, holders, kind: d.kind, delivery: direct ? 'Titulaires' : 'Acheteur' };
}

export const nameOf = (p: Person) => [p.first, p.last].join(' ').trim();
export const validEmail = (s: string) =>
  s.length <= 254 && /^[^\s@,;<>]+@[^\s@,;.<>]+(?:\.[^\s@,;.<>]+)+$/.test(s.trim());

