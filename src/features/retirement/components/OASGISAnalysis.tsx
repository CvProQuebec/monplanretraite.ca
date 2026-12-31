import React, {useState} from 'react';
import {Card,CardContent,CardHeader,CardTitle} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {OASGISService, type BenefitRequest, type OASGISCalculation} from '../services/OASGISService';
import {useLanguage} from '../hooks/useLanguage';

export function OASGISAnalysisComponent({initialData}:{initialData?:BenefitRequest}){
  const {language}=useLanguage();
  const fr=language==='fr';
  const tr=(a:string,b:string)=>fr?a:b;
  const money=(v:number)=>v.toLocaleString(fr?'fr-CA':'en-CA',{style:'currency',currency:'CAD'});
  const [group,setGroup]=useState(initialData?.statutConjoint==='SEUL'?'single':initialData?.situationConjoint??'');
  const [result,setResult]=useState<OASGISCalculation|string>();
  const now=new Date();
  const style={display:'block',width:'100%',minWidth:0,fontSize:16,minHeight:46,border:'1px solid currentColor',borderRadius:6,padding:8};
  const field=(name:string,label:string,value?:number,max=999999999,min=0,step=1)=>
    <label>{label}<input style={style} required type="number" {...{name,min,max,step}} defaultValue={value}/></label>;
  function calculate(e:React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    const data=new FormData(e.currentTarget);
    const n=(key:string)=>Number(data.get(key));
    const [annee,mois]=String(data.get('period')).split('-').map(Number);
    if(annee<2025||annee>2026){
      setResult(tr('Période non couverte. Choisissez un mois de 2025 ou de 2026.',
        'Period unavailable. Choose a month in 2025 or 2026.'));
      return;
    }
    try{
      setResult(OASGISService.calculateOASGIS({annee,mois,age:n('age'),moisDepuisAnniversaire:n('months'),
        reportMois:n('delay'),anneesResidence:n('years'),revenuAnnuel:n('net'),
        statutConjoint:!group?'INCONNU':group==='single'?'SEUL':'MARIE',
        situationConjoint:group==='single'?undefined:group as BenefitRequest['situationConjoint'],
        revenuSRG:n('income'),revenuTravail:n('work'),revenuConjoint:n('partner'),
        revenuTravailConjoint:n('partnerWork'),examenRequis:data.has('review')}));
    }catch{
      setResult(tr('Vérifiez les revenus. Le revenu de travail doit être inclus dans le total.',
        'Check your income. Earnings must be included in the total.'));
    }
  }
  return <Card data-testid="benefits" style={{maxWidth:820,margin:'auto',fontSize:18,lineHeight:1.55}}>
    <CardHeader><CardTitle>{tr('Sécurité de la vieillesse (SV) et Supplément de revenu garanti (SRG)',
      'Old Age Security (OAS) and Guaranteed Income Supplement (GIS)')}</CardTitle></CardHeader>
    <CardContent>
      <p>{tr('Estimation pour une personne qui vit au Canada. La SV est offerte ici pour 2025 et 2026. Le SRG couvre uniquement octobre à décembre 2026.',
        'Estimate for one person living in Canada. OAS covers 2025 and 2026. GIS covers October to December 2026 only.')}</p>
      <form onChange={()=>setResult(undefined)} onSubmit={calculate} style={{display:'grid',gap:18,marginBlock:20,gridTemplateColumns:'minmax(0,1fr)'}}>
        <label>{tr('Mois du versement','Payment month')}
          <input name="period" type="month" style={style} required defaultValue={now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')}/></label>
        {field('age',tr('Âge au cours de ce mois','Age during that month'),initialData?.age,119)}
        {field('months',tr('Mois écoulés depuis votre anniversaire (0 le mois même)','Months since your birthday (0 during that month)'),undefined,11)}
        {field('years',tr('Années de résidence au Canada entre 18 et 65 ans','Years in Canada between ages 18 and 65'),initialData?.anneesResidence,47)}
        {field('delay',tr('Mois de report de la SV après 65 ans','Months OAS was deferred after age 65'),0,60)}
        <p>{tr('Pour la récupération, utilisez le revenu de deux ans plus tôt de janvier à juin, et celui de l’année précédente de juillet à décembre.',
          'For recovery, use income from two years earlier for January to June and the previous year for July to December.')}</p>
        {field('net',tr('Revenu net mondial annuel ($)','Annual net world income ($)'),initialData?.revenuAnnuel,999999999,0,0.01)}
        <fieldset style={{display:'grid',gap:16,minWidth:0}}>
          <legend>{tr('SRG du 4ᵉ trimestre de 2026 (facultatif)','GIS for Q4 2026 (optional)')}</legend>
          <label>{tr('Situation du ménage','Household situation')}
            <select style={style} name="group" value={group} onChange={e=>setGroup(e.target.value)}>
              <option value="">{tr('SV seulement','OAS only')}</option>
              <option value="single">{tr('Personne seule','Single')}</option>
              <option value="two">{tr('Conjoint avec pleine SV','Partner with full OAS')}</option>
              <option value="one">{tr('Conjoint sans SV ni Allocation','Partner without OAS or Allowance')}</option>
              <option value="allowance">{tr('Conjoint avec Allocation','Partner with Allowance')}</option>
            </select></label>
          {group&&<>
            <p>{tr('Revenus de 2025 avant l’exemption pour travail, sans la SV, le SRG ni l’Allocation. Inscrivez 0 en l’absence de revenu.',
              '2025 income before the earnings exemption, excluding OAS, GIS and Allowance. Enter 0 for no income.')}</p>
            {field('income',tr('Votre revenu total ($)','Your total income ($)'),undefined,999999999,0,0.01)}
            {field('work',tr('Part provenant du travail ($)','Your earnings included above ($)'),undefined,999999999,0,0.01)}
            {group!=='single'&&<>
              {field('partner',tr('Revenu total du conjoint ($)','Partner’s total income ($)'),initialData?.revenuConjoint,999999999,0,0.01)}
              {field('partnerWork',tr('Part du conjoint provenant du travail ($)','Partner’s earnings included above ($)'),undefined,999999999,0,0.01)}
            </>}
            <label><input type="checkbox" name="review"/> {tr('Parrainage ou situation particulière à vérifier','Sponsorship or special circumstances requiring review')}</label>
          </>}
        </fieldset>
        <Button type="submit" style={{fontSize:18,minHeight:48}}>{tr('Calculer','Calculate')}</Button>
      </form>
      <div role="status">{typeof result==='string'?result:result&&<>
        <strong>{tr('Estimation mensuelle','Monthly estimate')} · {result.period.replace('-Q',fr?' T':' Q')}</strong>
        <p>{tr('SV brute','Gross OAS')} {money(result.securiteVieillesse.montantMensuel)}</p>
        <p>{tr('Récupération estimée selon le revenu de','Estimated recovery based on income for')} {result.anneeRevenu} — {money(result.securiteVieillesse.recuperationPartielle)}</p>
        <p>{tr('SV après récupération','OAS after recovery')} {money(result.securiteVieillesse.montantApresRecuperation)}</p>
        <p>{tr('Votre SRG','Your GIS')} — {group&&result.supplementRevenuGaranti.disponible?
          money(result.supplementRevenuGaranti.montantMensuel):tr('Non calculé. Vérifiez la période, la pleine pension et votre situation.',
            'Not calculated. Check the period, full pension and your situation.')}</p>
      </>}</div>
    </CardContent>
  </Card>;
}
