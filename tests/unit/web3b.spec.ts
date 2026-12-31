import { expect, it } from 'vitest';
import { PayrollCalendarService as P, salaryForYear } from '@/services/PayrollCalendarService';
import { IncomeIntegrationService as Income } from '@/services/IncomeIntegrationService';
import { calculatePaymentCount } from '@/utils/incomeCalculationUtils';

const firstPayDateOfYear = '2026-01-01';
const salary = { type: 'salaire', isActive: true, salaryStartDate: firstPayDateOfYear,
  salaryFrequency: 'biweekly' as const, salaryNetAmount: 1500 };
it.each([['biweekly',27],['every15days',25],['semimonthly',24]] as const)('calendar and budget %s',(frequency,n)=>{
  const config = {firstPayDateOfYear, frequency};
  expect(P.validateConfig(config).isValid).toBe(true);
  expect(calculatePaymentCount(firstPayDateOfYear,'2026-12-31',frequency)).toBe(n);
  expect(P.calculateTotalEarnings(config,1500,new Date(2026,11,31))).toBe(n*1500);
  expect(Income.convertToFinancialAssistantFormat([{...salary,salaryFrequency:frequency}],[],2026).monthlyIncome).toBe(n*125);
});
it('requires confirmation for ambiguous historical entries',()=>{
  expect(P.validateConfig({ firstPayDateOfYear, frequency:'bimonthly' }).isValid).toBe(false);
});
it('keeps the anchor after February',()=>{
  const dates=P.generatePayrollCalendar({firstPayDateOfYear:'2028-01-31',frequency:'monthly'},2028);
  expect(dates.slice(0,3).map(x=>x.payDate.getDate())).toEqual([31,29,31]);
});
it('keeps the schedule across an amount change',()=>{
  expect(salaryForYear({...salary,salaryRevisionDate:'2026-01-10',salaryRevisionAmount:1600},2026)).toBe(1500+26*1600);
});

it('rejects impossible dates and dates outside the fixed schedule',()=>{
  expect(()=>calculatePaymentCount('2026-02-29','2026-12-31','biweekly')).toThrow();
  expect(()=>calculatePaymentCount('2026-02-14','2026-12-31','semimonthly')).toThrow();
});
it('includes the final payday and honours the first payday separately from start of work',()=>{
  const e={...salary,salaryFirstPaymentDate:'2026-01-08',salaryEndDate:'2026-01-22'};
  expect(salaryForYear(e,2026,new Date(2026,0,7))).toBe(0);
  expect(salaryForYear(e,2026)).toBe(3000);
});
it('starts a changed cycle on the first revised payday without counting it twice',()=>{
  expect(salaryForYear({...salary,salaryRevisionDate:'2026-01-15',salaryRevisionFrequency:'semimonthly',
    salaryRevisionAmount:1600,salaryEndDate:'2026-02-01'},2026)).toBe(4700);
});
it('preserves legacy data and blocks both kinds of unconfirmed frequency',()=>{
  for (const field of ['salaryFrequency','salaryRevisionFrequency']) {
    const e=Object.freeze({...salary,[field]:'bimonthly'});
    expect(Income.convertToFinancialAssistantFormat([e],[],2026).payrollPending).toBe(true);
    expect(()=>salaryForYear(e,2026)).toThrow();
  }
});
it('distinguishes an inactive entry and a genuine zero revision for a couple',()=>{
  const e={...salary,salaryRevisionDate:'2026-01-15',salaryRevisionAmount:0};
  const budget=Income.convertToFinancialAssistantFormat([e,{...salary,isActive:false}],[salary],2026);
  expect(budget.monthlyIncome*12).toBe(42000);
});
