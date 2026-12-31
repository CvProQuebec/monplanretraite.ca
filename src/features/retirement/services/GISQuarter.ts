// EDSC, tables officielles 1 à 4. Chaque ligne contient le plafond exclusif
// du revenu annuel puis le SRG mensuel par bénéficiaire, en cents.
// https://open.canada.ca/data/en/dataset/dfa4daf1-669e-4514-82cd-982f27707ed0
import tables from './gis2026Q4.json';

import {quarter} from '../../../services/parameters/benefits';
export {quarter};
export const groups=['single','two','one','allowance'] as const;
export type Group=typeof groups[number];
export type Income={work:number;other:number;registered:number};
export type GISInput={
  period:string;group:Group;
  status:'full'|'deferred'|'partial'|'outside'|'review';
  first:Income;second:Income;
};
export const emptyIncome=():Income=>({work:0,other:0,registered:0});
export const validCents=(n:number)=>Number.isSafeInteger(n)&&n>=0&&n<=99999999999;
export function validInput(p?:GISInput):p is GISInput {
  const ok=(v:Income)=>!!v&&[v.work,v.other,v.registered].every(validCents);
  return !!p&&p.period===quarter&&groups.includes(p.group)&&
    ['full','deferred','partial','outside','review'].includes(p.status)&&ok(p.first)&&ok(p.second);
}
// L'exemption s'applique séparément à chaque personne, emploi et activité autonome réunis.
export function earnedCounted(work:number){
  if(!validCents(work)) throw new RangeError('Income');
  return Math.max(0,work-1500000)+Math.max(0,Math.min(work,1500000)-500000)/2;
}
export function rowFor(group:Group,income:number){
  if(!Number.isFinite(income)||income<0||!groups.includes(group)) throw new RangeError('GIS');
  const table=tables[groups.indexOf(group)];
  let lo=0,hi=table.length;
  while(lo<hi){
    const mid=(lo+hi)>>>1;
    if(income<table[mid][0]) hi=mid; else lo=mid+1;
  }
  const amount=table[lo]?.[1]??0;
  while(lo+1<table.length&&table[lo+1][1]===amount)lo++;
  return {amount,next:table[lo]?.[0]??(amount?table[table.length-1][0]:null),
    limit:table[table.length-1][0]};
}
export function simulate(p:GISInput,withdrawal=0){
  if(!validInput(p)||!validCents(withdrawal))throw new RangeError('GIS input');
  if(p.status!=='full')return null;
  const people=p.group==='single'?[p.first]:[p.first,p.second];
  const income=people.reduce((s,v)=>s+earnedCounted(v.work)+v.other+v.registered,0);
  const base=rowFor(p.group,income),after=rowFor(p.group,income+withdrawal);
  const recipients=p.group==='two'?2:1;
  return {income,base,after,recipients,monthly:base.amount*recipients,
    loss:(base.amount-after.amount)*recipients,
    room:base.next===null?null:Math.max(0,Math.ceil(base.next-income)-1)};
}
