import {expect,it} from 'vitest';
import {minimumRrif} from '@/services/tax/Rrif';
import {simulateYear,simulateYears} from '@/services/tax/ProjectionEngine';
import Greedy from '@/services/tax/optimizers/GreedyBaselineOptimizer';
import Beam from '@/services/tax/optimizers/DPBeamOptimizer';

const opening={rrsp:0,rrif:100000,nonRegistered:1000,tfsa:20000};
const assumptions={startAge:76,includeCPP:false,includeOAS:false,grossReturnTFSA:0,
  grossReturnNonReg:0,grossReturnRRSP:0,grossReturnRRIF:0};
it.each([[65,4000],[70,5000],[71,5280],[72,5400],[80,6820],[90,11920],[95,20000],[110,20000]])(
  'minimum at %i', (age,value)=>expect(minimumRrif(100000,age)).toBe(value));
it('uses January balance, not returns, and flags a shortfall',()=>{
  const [y]=simulateYears(opening,{...assumptions,grossReturnRRIF:-.99},[],1);
  expect(y.minimumRRIF).toBe(5980);
  expect(y.minimumShortfall).toBeCloseTo(4980);
  expect(y.closingBalances.rrif).toBe(0);
});
it('reconciles F-116 with a new and an established RRIF',()=>{
  for(const rrifOpenedAtStart of [true,false]){
    const [y]=simulateYears({...opening,rrsp:20000},{...assumptions,rrifOpenedAtStart},
      [{yearIndex:0,withdrawNonReg:40000}],1);
    expect(y.decisions.withdrawNonReg).toBe(1000);
    expect(y.tax.taxableFederal).toBe(rrifOpenedAtStart?125:6105);
    expect(y.incomeBreakdown.capitalGains).toBe(250);
    expect(y.closingBalances.nonRegistered).toBe(0);
  }
});
it('uses spouse election in subsequent years',()=>{
  const years=simulateYears(opening,{...assumptions,rrifOpenedAtStart:true,electedSpouseStartAge:64},[],3);
  expect(years.map(y=>y.minimumRRIF)).toEqual([0,4000,4000]);
});
it('transfers at year end and never taxes the transfer',()=>{
  const years=simulateYears({...opening,rrif:0,rrsp:100000},{...assumptions,startAge:69},[],3);
  expect(years.map(y=>y.transferredToRRIF)).toEqual([0,100000,0]);
  expect(years.map(y=>y.tax.taxableFederal)).toEqual([0,0,5280]);
});
it('applies early conversion after withdrawals and preserves existing fund minimum',()=>{
  const [y]=simulateYears({...opening,rrsp:40000},{...assumptions,startAge:65,conversionIndex:0},
    [{yearIndex:0,withdrawRRSP:10000}],1);
  expect(y.closingBalances.rrif).toBe(126000);
  expect(y.tax.taxableFederal).toBe(14000);
});
it('does not count TFSA as taxable income or duplicate the minimum',()=>{
  const y=simulateYear(0,76,opening,{yearIndex:0,withdrawTFSA:30000,withdrawRRIF:7000},assumptions);
  expect(y.netCash).toBe(27000);
  expect(y.tax.taxableFederal).toBe(7000);
});
it.each([0,1,5979.99,5980,5980.01,100001])('caps or raises %f',withdrawRRIF=>{
  const [y]=simulateYears(opening,assumptions,[{yearIndex:0,withdrawRRIF}],1);
  expect(y.decisions.withdrawRRIF).toBe(Math.min(100000,Math.max(5980,withdrawRRIF)));
});
it('rejects malformed amounts',()=>{
  for(const n of [-1,Infinity,NaN]){
    expect(()=>minimumRrif(n,80)).toThrow();
    expect(()=>simulateYear(0,76,opening,{yearIndex:0,withdrawNonReg:n},assumptions)).toThrow();
  }
});
it('handles zero and half cents',()=>{
  expect(minimumRrif(0,75)).toBe(0);
  expect(minimumRrif(1.25,72)).toBe(.07);
  expect(minimumRrif(0.1,70)).toBe(.01);
});
it('replays both optimizers against actual cash and balances',()=>{
  const params={opening:{...opening,nonRegistered:0,tfsa:0},assumptions,horizonYears:2,targetNetAnnual:10000};
  const beam=Beam.optimize({...params,rrspSteps:[0,10000],tfsaSteps:[0],nonRegSteps:[0]});
  for(const plan of [Greedy.optimize(params),beam.decisions]){
    const years=simulateYears(params.opening,assumptions,plan,2);
    for(const y of years)expect(y.netCash).toBeCloseTo(10000,1);
    expect(years[1].closingBalances.rrif).toBeCloseTo(80000,1);
  }
});

import {MonteCarloService} from '@/features/retirement/services/MonteCarloService';
it('does not create assets from registered withdrawals or drop the last return',()=>{
  const year=new Date().getFullYear();
  const data={personal:{naissance1:(year-80)+'-01-01'},savings:{reer1:100000,reer2:0},
    retirement:{rrqAgeActuel1:65,esperanceVie1:81,pensionPrivee1:0,pensionPrivee2:0}};
  const result=MonteCarloService.runSimulation(data as any,{netWorth:100000,monthlyExpenses:0} as any,
    {numberOfSimulations:3,expectedReturn:0,returnVolatility:0,marketCrashProbability:0,sequenceRisk:false});
  for(const y of result.simulations){
    expect(y.finalCapital).toBe(100000);
    expect(y.returnSequence.length).toBe(y.trajectory.length);
  }
});
