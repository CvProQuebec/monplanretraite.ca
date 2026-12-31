import { expect, it } from 'vitest';
import { CPPService } from '@/features/retirement/services/CPPService';
import { CombinedPensionService as Plan } from '@/features/retirement/services/CombinedPensionService';
import type { CombinedPensionData } from '@/features/retirement/types/combined-pension';

function profile(): CombinedPensionData {
  const cpp = CPPService.generateDefaultCPPData();
  const dates = {dateNaissance:new Date(1960,0,1),dateRetraite:new Date(2025,0,1)};
  Object.assign(cpp.personal, dates, {gainsAnnuels:Array(39).fill(27500),anneesCotisation:39});
  return {cpp,rrq:{...dates,gainsAnnuels:[],anneesContribution:39,pensionBase:12000,pensionAjustee:0},
    personalSavings:{montantInitial:0,contributionMensuelle:0,typeCompte:'CELI',tauxRendement:0},
    retirementAge:65,lifeExpectancy:90,inflationRate:0,investmentReturn:0};
}
it('RPC converts the simplified annual base to dollars per month',()=>{
  expect(CPPService.calculateCPPPension(profile().cpp).montantMensuel).toBe(500);
});
it('RPC counts six months beyond age 65',()=>{
  const {cpp}=profile();
  cpp.personal.dateRetraite=new Date(2025,6,1);
  expect(CPPService.calculateCPPPension(cpp).details.facteurAjustement).toBe(1.042);
});
it('never adds two estimates for one person without a decision',()=>{
  const out=Plan.calculateCombinedPension(profile());
  expect(out.selectionRequired).toBe(true);
  expect(out.totalAnnualIncome).toBe(0);
  expect(out.personalSavings.dureeSoutien).toBe(0);
});
it.each([['rrq',1000],['cpp',500]] as const)('uses only the selected %s', (scheme,amount)=>{
  const out=Plan.calculateCombinedPension({...profile(),publicPlan:scheme});
  expect(out.totalMonthlyIncome).toBe(amount);
  expect(out.totalAnnualIncome).toBe(amount*12);
});
it('keeps different ages for two distinct people',()=>{
  const a=profile();
  a.rrq.dateRetraite=new Date(2032,0,1);
  const b=profile();
  b.cpp.personal.dateRetraite=new Date(2025,6,1);
  const household=Plan.calculateHousehold([{personId:'A',data:{...a,publicPlan:'rrq'}},{personId:'B',data:{...b,publicPlan:'cpp'}}]);
  expect(household.totalMonthlyIncome).toBe(1588+521);
});

it('blocks unconfirmed pensions in downstream totals and scenarios',()=>{
  const data=profile();
  expect(()=>Plan.calculateHousehold([{personId:'A',data}])).toThrow();
  expect(()=>Plan.generateRetirementScenarios(data)).toThrow();
  expect(()=>Plan.runMonteCarloSimulation(data,1)).toThrow();
});
it('rejects duplicate household identifiers',()=>{
  const data={...profile(),publicPlan:'cpp' as const};
  expect(()=>Plan.calculateHousehold([{personId:'A',data},{personId:' A ',data}])).toThrow();
});
it('handles month ends, an anniversary and invalid dates',async()=>{
  const { completedMonths,ageInMonths }=await import('@/features/retirement/services/PensionTiming');
  expect(ageInMonths('1960-02-29',new Date(2025,1,28))).toBe(780);
  expect(ageInMonths('1961-01-09',new Date(2026,0,8))).toBe(779);
  expect(ageInMonths('1961-01-09',new Date(2026,0,9))).toBe(780);
  expect(()=>completedMonths(new Date(NaN),new Date())).toThrow();
  const {cpp}=profile();
  cpp.personal.dateRetraite=new Date(NaN);
  expect(CPPService.validateCPPData(cpp).isValid).toBe(false);
});
it('rejects invalid ages and non-finite capital',()=>{
  const data=profile();
  data.rrq.dateRetraite=new Date(2019,11,31);
  expect(()=>Plan.calculateCombinedPension(data)).toThrow();
  const other=profile();
  other.personalSavings.montantInitial=Infinity;
  expect(()=>Plan.calculateCombinedPension(other)).toThrow();
});
it('keeps a single selected pension and counts capital income only once',()=>{
  const data=profile();
  data.personalSavings.montantInitial=120000;
  expect(Plan.calculateCombinedPension({...data,publicPlan:'rrq'}).totalMonthlyIncome).toBe(1400);
  expect(Plan.calculateCombinedPension({...data,publicPlan:'cpp'}).totalMonthlyIncome).toBe(900);
});

it('requires an explicit choice in the standalone combined planner',async()=>{
  const {createElement:h}=await import('react');
  const {render,fireEvent}=await import('@testing-library/react');
  const {LanguageProvider}=await import('@/features/retirement/hooks/useLanguage');
  const {CombinedPensionPlanner}=await import('@/features/retirement/components/CombinedPensionPlanner');
  const view=render(h(LanguageProvider,{children:h(CombinedPensionPlanner)}));
  try {
    const calculate=view.getByRole('button',{name:/^(Calculer|Calculate)$/}) as HTMLButtonElement;
    expect(calculate.disabled).toBe(true);
    const plan=view.getByRole('combobox');
    fireEvent.change(plan,{target:{value:'rrq'}});
    fireEvent.click(calculate);
    expect(view.container.textContent).toMatch(/Rente du RRQ|QPP pension/);
    fireEvent.change(plan,{target:{value:'cpp'}});
    expect(view.container.textContent).not.toMatch(/Rente du RRQ|QPP pension/);
    fireEvent.click(calculate);
    expect(view.container.textContent).toMatch(/Pension du RPC|CPP Pension/);
  } finally { view.unmount(); }
});
