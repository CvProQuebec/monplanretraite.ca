import registry from '../../../services/parameters/government.json';
const rates: Record<string,readonly [number,number]> = Object.fromEntries(
  Object.entries(registry.sv).map(([key,[a,b]])=>[key,[a,b] as const]));
export const periods=Object.keys(rates);
export const recoveryLimits:Record<number,number>=registry.recovery;
export function reference(year:number,month:number) {
  if(!Number.isInteger(year)||!Number.isInteger(month)||month<1||month>12) throw new RangeError('Date');
  const key=year+'-'+Math.ceil(month/3);
  const maxima=rates[key];
  const taxYear=year-(month<7?2:1);
  if(!maxima||!recoveryLimits[taxYear]) throw new RangeError('OAS period');
  return {key,maxima,taxYear,limit:recoveryLimits[taxYear]};
}
type Request={
  year:number;month:number;ageMonths:number;residence:number;delay:number;
  abroad?:boolean;income?:number;residenceAtStart?:number;
};
// Cas ordinaire, admissibilité initiale à 65 ans. Âge atteint au cours du mois de versement.
export function estimateOAS(p:Request) {
  const ref=reference(p.year,p.month);
  const {ageMonths,residence,delay,abroad,income}=p;
  const atStart=p.residenceAtStart??residence;
  if(![ageMonths,residence,delay,atStart].every(Number.isInteger)||ageMonths<0||ageMonths>1440||
    residence<0||residence>47||delay<0||delay>60||atStart<residence||atStart>residence+Math.ceil(delay/12)||
    (income!==undefined&&(!Number.isFinite(income)||income<0))) throw new RangeError('OAS input');
  const eligible=residence>=(abroad?20:10);
  const started=ageMonths>780+delay;
  const maximum=ref.maxima[ageMonths>900?1:0];
  // LSV art. 7.1 : ne pas appliquer la bonification à des années supplémentaires.
  const weight=Math.max(Math.min(40,residence)*(1000+6*delay),Math.min(40,atStart)*1000);
  const gross=eligible && started?Math.round(maximum*weight/40000):0;
  const recovery=income===undefined?null:Math.min(gross,Math.round(Math.max(0,Math.round(income*100)-ref.limit*100)/80));
  return {...ref,eligible,started,maximum:maximum/100,gross:gross/100,
    recovery:recovery===null?null:recovery/100,net:recovery===null?null:(gross-recovery)/100,
    gisPossible:eligible&&started&&!abroad};
}
type Half={annee?:number;periode1?:{montant?:number};periode2?:{montant?:number}};
type RecordData={personal?:{naissance1?:string;naissance2?:string};retirement?:{
  svAgeDebut1?:number;svAgeDebut2?:number;svMontant1?:number;svMontant2?:number;
  svBiannual1?:Half;svBiannual2?:Half;
}};
const cents=(v?:number)=>typeof v==='number'&&Number.isFinite(v)&&v>0?Math.round(v*100):0;

// Montants inscrits au dossier, déjà ajustés. Ne jamais y ajouter une pension théorique.
export function recordedOAS(data:RecordData|undefined,id:number,date=new Date()){
  const r=data?.retirement;
  const birth=id===1?data?.personal?.naissance1:data?.personal?.naissance2;
  const start=(id===1?r?.svAgeDebut1:r?.svAgeDebut2)||65;
  const half=id===1?r?.svBiannual1:r?.svBiannual2;
  const flat=cents(id===1?r?.svMontant1:r?.svMontant2);
  const year=date.getFullYear(),now=date.getMonth();
  const split=!!half && !!(half.annee||cents(half.periode1?.montant)||cents(half.periode2?.montant));
  const stale=split && half.annee!==year;
  const validBirth=!birth||(/^\d{4}-\d\d-\d\d$/.test(birth)&&Number.isFinite(Date.parse(birth))&&new Date(birth).toISOString().slice(0,10)===birth);
  const first=birth?(Number(birth.slice(0,4))-year)*12+Number(birth.slice(5,7))+Math.round(start*12):0;
  const amounts=Array.from({length:12},(_,m)=>{
    if(stale||!validBirth||!Number.isFinite(start)||start<65||start>70||m<first) return 0;
    return split?cents(m<6?half?.periode1?.montant:half?.periode2?.montant):flat;
  });
  const sum=(end:number)=>amounts.slice(0,end).reduce((a,b)=>a+b,0)/100;
  return {monthly:amounts[now]/100,annual:sum(12),completed:sum(now),stale,
    source:stale?'expired':split?'periods':flat?'entered':'missing',start};
}
export function householdOAS(data:RecordData|undefined,date=new Date()){
  const members=[recordedOAS(data,1,date),recordedOAS(data,2,date)];
  const total=(k:'monthly'|'annual'|'completed')=>Math.round((members[0][k]+members[1][k])*100)/100;
  return {members,monthly:total('monthly'),annual:total('annual'),completed:total('completed')};
}