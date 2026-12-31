// Dates describe the age milestone, not the bank deposit date.
export function completedMonths(birth: Date, at: Date) {
  if (![birth,at].every(d=>d instanceof Date && Number.isFinite(d.getTime()))) {
    throw new RangeError('Invalid civil date');
  }
  const year=at.getFullYear(), month=at.getMonth();
  const last=new Date(year,month+1,0).getDate();
  const months=(year-birth.getFullYear())*12 + month-birth.getMonth()
    - Number(at.getDate()<Math.min(last,birth.getDate()));
  if (months<0) throw new RangeError('Date before birth');
  return months;
}

export function ageInMonths(iso?: string, at=new Date()) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return 0;
  const [y,m,d]=iso.split('-').map(Number);
  const birth=new Date(y,m-1,d);
  if (birth.getFullYear()!==y || birth.getMonth()!==m-1 || birth.getDate()!==d) return 0;
  try { return completedMonths(birth,at); } catch { return 0; }
}

export function milestone(birth:Date, age:number) {
  if (!Number.isFinite(age)) throw new RangeError('Invalid age');
  const month=birth.getMonth()+Math.round(age*12);
  const last=new Date(birth.getFullYear(),month+1,0).getDate();
  return new Date(birth.getFullYear(),month,Math.min(last,birth.getDate()));
}

// Educational RRQ estimate: use the higher reduction unless a rate is supplied.
export function pensionFactor(plan:'cpp'|'rrq', months:number, rrqReduction=0.006) {
  if (!Number.isInteger(months) || months<720) throw new RangeError('Minimum age 60');
  if (!Number.isFinite(rrqReduction) || rrqReduction<0.005 || rrqReduction>0.006) {
    throw new RangeError('Invalid early reduction');
  }
  const delta=Math.min(months,plan==='cpp'?840:864)-780;
  const rate=delta>=0 ? 0.007 : plan==='cpp' ? 0.006 : rrqReduction;
  return Math.round((1+delta*rate)*1e10)/1e10;
}

export function estimateRRQ(age:number, monthly:number, target:number) {
  if (!Number.isFinite(monthly) || monthly<=0 || !Number.isFinite(age) || age<60 ||
      !Number.isFinite(target) || target<60) return 0;
  const ratio=pensionFactor('rrq',Math.round(target*12))/pensionFactor('rrq',Math.round(age*12));
  return Math.round(monthly*ratio*100)/100;
}
