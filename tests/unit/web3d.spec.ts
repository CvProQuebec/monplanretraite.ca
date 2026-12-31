import { expect, it } from 'vitest';
import { computeTaxYear } from '@/services/tax/TaxEngine';
import { OASGISService } from '@/features/retirement/services/OASGISService';

const base = { age:65, revenuAnnuel:0, statutConjoint:'SEUL' as const, anneesResidence:40,
  annee:2026, mois:10, revenuSRG:0 };
const run=OASGISService.calculateOASGIS.bind(OASGISService);
it.each([60,64])('does not pay current GIS at %i', age=>{
  expect(run({...base,age}).supplementRevenuGaranti.montantMensuel).toBe(0);
});
it.each([74,76])('uses the July recovery cycle at %i', age=>{
  expect(run({...base,age,revenuAnnuel:100000}).securiteVieillesse.recuperationPartielle).toBe(81.83);
});
it('uses the higher rate after 75',()=>{
  expect(run({...base,age:76}).securiteVieillesse.montantMensuel).toBe(838.75);
});
it('does not invent annual GIS when OAS is absent',()=>{
  expect(computeTaxYear({ordinaryIncome:0,age:60}).gisBenefit).toBe(0);
});
it.each([[50000,7250],[60000,8857.50]])('2025 federal gross on %i',(ordinaryIncome,expected)=>{
  expect(computeTaxYear({ordinaryIncome}).federalTaxBeforeCredits).toBeCloseTo(expected,6);
});
it('2025 Quebec gross',()=>{
  expect(computeTaxYear({ordinaryIncome:60000}).quebecTaxBeforeCredits).toBeCloseTo(8737.25,6);
});

import {householdOAS} from '@/features/retirement/services/OASMonthly';
import {earnedCounted} from '@/features/retirement/services/GISQuarter';

it.each([[65,0,0],[65,1,762.5],[75,0,762.5],[75,1,838.75]])('anniversary %i + %i',(age,months,expected)=>{
  expect(run({...base,age,moisDepuisAnniversaire:months}).securiteVieillesse.montantMensuel).toBe(expected);
});
it.each([[6,2024,90997],[7,2025,93454]])('recovery period month %i',(mois,year,threshold)=>{
  for(const delta of [-0.01,0,0.01,80]){
    const r=run({...base,mois,revenuAnnuel:threshold+delta});
    expect(r.anneeRevenu).toBe(year);
    expect(r.securiteVieillesse.seuil_recuperation).toBe(threshold);
    expect(r.securiteVieillesse.recuperationPartielle).toBe(delta===80?1:0);
  }
});
it('limits recovery to pension and checks partial and delayed pensions',()=>{
  expect(run({...base,revenuAnnuel:500000}).securiteVieillesse.recuperationPartielle).toBe(762.5);
  expect(run({...base,anneesResidence:9}).securiteVieillesse.montantMensuel).toBe(0);
  expect(run({...base,anneesResidence:20}).supplementRevenuGaranti.disponible).toBe(false);
  expect(run({...base,reportMois:12}).supplementRevenuGaranti.montantMensuel).toBe(0);
  expect(run({...base,age:70,reportMois:60}).securiteVieillesse.montantMensuel).toBe(1037);
});
it('requires a covered period, status and income',()=>{
  for(const patch of [{mois:9},{horsCanada:true},{examenRequis:true},{revenuSRG:undefined},{statutConjoint:'MARIE' as const}]){
    expect(run({...base,...patch}).supplementRevenuGaranti.disponible).toBe(false);
  }
  expect(()=>run({...base,annee:2027})).toThrow();
  expect(()=>run({...base,revenuTravail:1})).toThrow();
});
it('exempts earnings individually',()=>{
  for(const [work,counted] of [[499999,0],[500000,0],[500001,0.5],[1499999,499999.5],[1500000,500000],[1500001,500001]])
    expect(earnedCounted(work)).toBe(counted);
  const couple={...base,statutConjoint:'MARIE' as const,situationConjoint:'two' as const,revenuConjoint:0};
  const gis=run(couple).supplementRevenuGaranti.montantMensuel;
  expect(gis).toBeGreaterThan(0);
  expect(run({...couple,revenuSRG:5000,revenuTravail:5000,revenuConjoint:5000,revenuTravailConjoint:5000}).supplementRevenuGaranti.montantMensuel).toBe(gis);
});
it('counts actual months and individual benefits once',()=>{
  const data={personal:{naissance1:'1961-06-01',naissance2:'1962-01-01'},retirement:{svMontant1:600,svMontant2:700}};
  expect(householdOAS(data,new Date(2026,11,1))).toMatchObject({monthly:600,annual:3600});
});
it.each([2025,2026])('annual tax with and without benefits %i',taxYear=>{
  const profile={ordinaryIncome:15000,age:65,taxYear};
  const without=computeTaxYear(profile);
  const withSV=computeTaxYear({...profile,oas:8000});
  const both=computeTaxYear({...profile,oas:8000,confirmedGIS:1000});
  expect(both.taxableFederal).toBe(without.taxableFederal+8000);
  expect(both.netIncome-withSV.netIncome).toBeCloseTo(1000);
  expect(()=>computeTaxYear({...profile,confirmedGIS:1000})).toThrow();
  expect(()=>computeTaxYear({...profile,taxYear:2027})).toThrow();
});
