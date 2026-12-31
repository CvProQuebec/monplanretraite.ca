// src/services/PayrollCalendarService.ts
// Service pour gérer le calendrier de paie avec chevauchement entre années

export interface PayrollPeriod {
  periodNumber: number;
  startDate: Date;
  endDate: Date;
  payDate: Date;
  isFullPeriod: boolean;
  year: number;
}

export type PayFrequency = 'weekly' | 'biweekly' | 'every15days' | 'semimonthly' | 'monthly' | 'bimonthly';

export interface PayrollCalendarConfig {
  firstPayDateOfYear: string;
  frequency: PayFrequency;
  workDaysPerPeriod?: number;
}

export interface SalarySchedule {
  salaryFrequency?: PayFrequency;
  salaryFirstPaymentDate?: string;
  salaryFirstPayDateOfYear?: string;
  salaryStartDate?: string;
  salaryEndDate?: string;
  salaryNetAmount?: number;
  salaryRevisionDate?: string;
  salaryRevisionAmount?: number;
  salaryRevisionFrequency?: PayFrequency;
  projectedAnnual?: number;
  annualAmount?: number;
}

function civil(text: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) throw new RangeError('Date invalide');
  const [y,m,d] = text.split('-').map(Number);
  const date = new Date(y,m-1,d);
  if (date.getFullYear() !== y || date.getMonth() !== m-1 || date.getDate() !== d) {
    throw new RangeError('Date invalide');
  }
  return date;
}

function shift(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()+days);
}

// Use the original monthly anchor even after a shorter month.
function step(date: Date, frequency: PayFrequency, anchor: number, direction: 1 | -1) {
  const y = date.getFullYear(), m = date.getMonth(), d = date.getDate();
  switch (frequency) {
    case 'weekly': return shift(date,7*direction);
    case 'biweekly': return shift(date,14*direction);
    case 'every15days': return shift(date,15*direction);
    case 'monthly': return new Date(y,m+direction,Math.min(anchor,new Date(y,m+direction+1,0).getDate()));
    case 'semimonthly':
      if (direction === 1) return d === 1 ? new Date(y,m,15) : new Date(y,m+1,1);
      return d === 15 ? new Date(y,m,1) : new Date(y,m-1,15);
    default: throw new RangeError('Confirmez la fréquence de paie.');
  }
}

export class PayrollCalendarService {
  static validateConfig(config: PayrollCalendarConfig) {
    const errors: string[] = [];
    try {
      const first = civil(config.firstPayDateOfYear);
      if (config.frequency === 'semimonthly' && ![1,15].includes(first.getDate())) {
        errors.push('Choisissez le 1er ou le 15 du mois.');
      }
    } catch { errors.push('Date du premier versement invalide'); }
    if (!['weekly','biweekly','every15days','semimonthly','monthly'].includes(config.frequency)) {
      errors.push('Confirmez la fréquence de paie.');
    }
    return {isValid: !errors.length, errors};
  }

  static generatePayrollCalendar(config: PayrollCalendarConfig, year: number): PayrollPeriod[] {
    const validation = this.validateConfig(config);
    if (!validation.isValid || !Number.isInteger(year) || year < 1000 || year > 9999) {
      throw new RangeError(validation.errors[0] || 'Année invalide');
    }
    let payDate = civil(config.firstPayDateOfYear);
    const anchor = payDate.getDate();
    const periods: PayrollPeriod[] = [];
    while (payDate.getFullYear() <= year) {
      if (payDate.getFullYear() === year) {
        periods.push({periodNumber: periods.length+1, year, payDate,
          startDate: step(payDate,config.frequency,anchor,-1),
          endDate: shift(payDate,-1), isFullPeriod: true});
      }
      payDate = step(payDate,config.frequency,anchor,1);
    }
    return periods;
  }

  static calculateCompletedPeriods(config: PayrollCalendarConfig, targetDate = new Date()) {
    return this.generatePayrollCalendar(config,targetDate.getFullYear()).filter(p=>p.payDate <= targetDate);
  }

  static calculateTotalEarnings(config: PayrollCalendarConfig, salaryAmount: number, targetDate = new Date()) {
    return cents(salaryAmount)*this.calculateCompletedPeriods(config,targetDate).length/100;
  }

  static generatePayrollSummary(config: PayrollCalendarConfig, year: number) {
    const calendar = this.generatePayrollCalendar(config, year);
    const completedPeriods = calendar.filter(p=>p.payDate <= new Date()).length;
    return {totalPeriods:calendar.length, completedPeriods, remainingPeriods:calendar.length-completedPeriods,
      firstPayDate:calendar[0]?.payDate, lastPayDate:calendar[calendar.length-1]?.payDate};
  }
}

function cents(amount: number) {
  if (!Number.isFinite(amount) || amount < 0 || !Number.isSafeInteger(Math.round(amount*100))) {
    throw new RangeError('Montant de paie invalide');
  }
  return Math.round(amount*100);
}

export function paymentCount(first: string, last: string, frequency: PayFrequency) {
  const start = civil(first), end = civil(last);
  let count = 0;
  for (let year=start.getFullYear(); year<=end.getFullYear(); year++) {
    count += PayrollCalendarService.generatePayrollCalendar({firstPayDateOfYear:first,frequency},year)
      .filter(p=>p.payDate<=end).length;
  }
  return count;
}

export function salaryForYear(entry: SalarySchedule, year: number, through = new Date(year,11,31)) {
  const frequency = entry.salaryFrequency;
  const revised = entry.salaryRevisionFrequency;
  if (frequency === 'bimonthly' || revised === 'bimonthly') throw new RangeError('Confirmez la fréquence de paie.');
  if (entry.salaryNetAmount === undefined) return entry.projectedAnnual ?? entry.annualAmount ?? 0;
  if (!frequency) throw new RangeError('Fréquence manquante');
  const first = entry.salaryFirstPayDateOfYear || entry.salaryFirstPaymentDate || entry.salaryStartDate;
  if (!first) {
    if (entry.salaryNetAmount === 0) return 0;
    throw new RangeError('Date de paie manquante');
  }
  const start = civil(entry.salaryStartDate || first);
  const end = entry.salaryEndDate ? civil(entry.salaryEndDate) : through;
  if (entry.salaryEndDate && end < start) throw new RangeError('Dates inversées');
  const change = entry.salaryRevisionDate ? civil(entry.salaryRevisionDate) : undefined;
  const newCycle = revised && revised !== frequency;
  if (!change && (newCycle || entry.salaryRevisionAmount != null)) throw new RangeError('Date de révision manquante');
  const dates = (date: string, freq: PayFrequency) =>
    PayrollCalendarService.generatePayrollCalendar({firstPayDateOfYear:date,frequency:freq},year)
      .map(p=>p.payDate).filter(d=>d>=start && d<=end && d<=through);
  let payments = dates(first,frequency);
  if (newCycle && change && entry.salaryRevisionDate) {
    payments = payments.filter(d=>d<change).concat(dates(entry.salaryRevisionDate,revised));
  }
  const before = cents(entry.salaryNetAmount);
  const after = cents(entry.salaryRevisionAmount ?? entry.salaryNetAmount);
  return payments.reduce((sum,d)=>sum+(change && d>=change ? after : before),0)/100;
}
