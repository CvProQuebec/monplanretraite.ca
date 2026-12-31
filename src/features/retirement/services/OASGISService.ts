import { estimateOAS } from './OASMonthly';
import { simulate, quarter, emptyIncome, type Group } from './GISQuarter';

export type BenefitRequest = {
  age:number; revenuAnnuel:number; statutConjoint:'SEUL'|'MARIE'|'CONJOINT_FAIT'|'INCONNU';
  anneesResidence:number; revenuConjoint?:number; annee?:number; mois?:number;
  moisDepuisAnniversaire?:number; reportMois?:number; horsCanada?:boolean;
  revenuSRG?:number; revenuTravail?:number; revenuTravailConjoint?:number;
  situationConjoint?:Exclude<Group,'single'>; examenRequis?:boolean;
};

function income(total:number,work=0){
  if(![total,work].every(Number.isFinite)||work<0||work>total) throw new RangeError('Income');
  return {work:Math.round(work*100),other:Math.round(total*100)-Math.round(work*100),registered:0};
}

export class OASGISService {
  static calculateOASGIS(p:BenefitRequest){
    const now=new Date();
    const year=p.annee??now.getFullYear(), month=p.mois??now.getMonth()+1;
    const months=p.moisDepuisAnniversaire??1,delay=p.reportMois??0;
    if(!Number.isInteger(p.age)||!Number.isInteger(months)||months<0||months>11||
      !Number.isFinite(p.revenuAnnuel)||(p.annee===undefined)!==(p.mois===undefined))
      throw new RangeError('Date or income');
    const sv=estimateOAS({year,month,ageMonths:p.age*12+months,residence:p.anneesResidence,
      delay,abroad:p.horsCanada,income:p.revenuAnnuel});
    const period=year+'-Q'+Math.ceil(month/3);
    const single=p.statutConjoint==='SEUL';
    const group=single?'single':p.situationConjoint;
    const gis=sv.gisPossible && p.anneesResidence>=40 && !p.examenRequis &&
      period===quarter && p.statutConjoint!=='INCONNU' && group && p.revenuSRG!==undefined &&
      (single||p.revenuConjoint!==undefined) ? simulate({period,group,status:'full',
        first:income(p.revenuSRG,p.revenuTravail),
        second:single?emptyIncome():income(p.revenuConjoint!,p.revenuTravailConjoint)}) : null;
    const amount=(gis?.base.amount??0)/100;
    return {period,anneeRevenu:sv.taxYear,
      securiteVieillesse:{montantMensuel:sv.gross,montantApresRecuperation:sv.net!,
        ageDebut:65+delay/12,seuil_recuperation:sv.limit,recuperationPartielle:sv.recovery!,
        recuperationComplete:sv.limit+sv.gross*80},
      supplementRevenuGaranti:{montantMensuel:amount,seuilRevenu:(gis?.base.limit??0)/100,
        disponible:!!gis||!sv.started,eligible:amount>0,combinaisonOptimale:false},
      optimisationCombinaison:{strategieRecommandee:'',impactFiscal:0,revenuNetProjecte:null}
    };
  }
}
export type OASGISCalculation=ReturnType<typeof OASGISService.calculateOASGIS>;
