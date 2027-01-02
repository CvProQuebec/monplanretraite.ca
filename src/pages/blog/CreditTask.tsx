import React,{useState} from 'react'
import data from './o8.json'
export function CreditTask({i,en}:{i:number;en:boolean}){
 const n=i-30,j=+en,t=(fr:string,eng:string)=>en?eng:fr
 const start=[['300','85'],[],[],[],['300','1000','300','3000']][n]
 const [values,set]=useState(start),[choice,pick]=useState(0),[checked,check]=useState<number[]>([])
 const money=(c:number)=>new Intl.NumberFormat(en?'en-CA':'fr-CA',{style:'currency',currency:'CAD'}).format(c/100)
 const labels=n===0?[t('Compte avant achat','Account before purchase'),t('Prix payé','Purchase price')]:['A','B'].flatMap(x=>[x+t(' · solde',' · balance'),x+t(' · limite',' · limit')])
 const controls=[
 [t('Débit','Debit'),t('Crédit','Credit')],
 [money(4000),money(20000),money(80000)],
 [t('Cibler le taux le plus élevé','Target highest rate'),t('Réduire le plus petit solde','Reduce smallest balance')],[],[]][n]
 const notes=[t('Aucun autre paiement en attente. Comparez les deux modes de paiement.','No other pending payments. Compare both payment methods.'),t('Choisissez un paiement sur le solde de 800 $.','Choose a payment on the $800 balance.'),t('Les soldes affichés tiennent déjà compte des versements minimums.','The balances already reflect minimum payments.'),t('Cochez les éléments à joindre à la note fictive. N’inscrivez aucune donnée personnelle.','Select items for the sample note. Do not enter personal information.'),t('Modifiez les soldes ou les limites. Les résultats sont arrondis à une décimale.','Change balances or limits. Results are rounded to one decimal place.')][n]
 const items=[t('Confirmation du 3 mars','March 3 confirmation'),t('Relevé du 20 mars','March 20 report'),t('Écart de 450 $','Difference of $450')]
 const [a,b,c,d]=values.map(x=>Math.round(Number(x.replace(',','.'))*100))
 const valid=values.every(x=>/^\d{1,7}([.,]\d{1,2})?$/.test(x))&&(n!==0||b<=a)&&(n!==4||(b>0&&d>0&&a<=b&&c<=d))
 const pct=(x:number,y:number)=>new Intl.NumberFormat(en?'en-CA':'fr-CA',{style:'percent',maximumFractionDigits:1}).format(x/y)
 const result=()=>{
 if(n===0)return [t('Compte après achat','Bank balance')+' · '+money(choice?a:a-b),t('À réserver pour la carte','Set aside for card')+' · '+money(choice?b:0),t('Reste pour les autres dépenses','Left for other expenses')+' · '+money(a-b)]
 if(n===1)return [t('Paiement choisi','Payment selected')+' · '+controls[choice],t('Solde avant frais et intérêts','Balance before fees and interest')+' · '+money(80000-[4000,20000,80000][choice])]
 if(n===2)return [controls[choice],t('Versement de 100 $ sur ','Apply $100 to ')+(choice?'B':'A'), 'A · '+money(choice?120000:110000),'B · '+money(choice?20000:30000),t('Total restant dans les deux cas','Total left in either case')+' · '+money(140000)]
 if(n===3)return [t('Exemple de note au prêteur','Sample note to lender'),...items.filter((_,k)=>checked.includes(k)),checked.length===3?t('Mon prêt est indiqué à 0 $ le 3 mars et à 450 $ le 20 mars. Pouvez-vous vérifier le solde transmis et me confirmer le résultat par écrit?','My loan shows $0 on March 3 and $450 on March 20. Could you check the reported balance and confirm the result in writing?'):t('Éléments à compléter','Items remaining')+' · '+(3-checked.length)]
 return ['A · '+pct(a,b),'B · '+pct(c,d),t('Ensemble','Combined')+' · '+money(a+c)+ ' / '+money(b+d)+' = '+pct(a+c,b+d)]
 }
 return <><p>{notes}</p>
 {values.map((x,k)=><label key={k}>{labels[k]} ($)<input inputMode="decimal" style={{width:145}} value={x} onChange={e=>set(values.map((v,m)=>k===m?e.target.value:v))}/></label>)}
 {controls.map((x,k)=><button key={k} aria-pressed={choice===k} onClick={()=>pick(k)}>{x}</button>)}
 {n===3&&items.map((x,k)=><label key={k}><input type="checkbox" checked={checked.includes(k)} onChange={e=>check(e.target.checked?[...checked,k]:checked.filter(m=>m!==k))}/>{x}</label>)}
 <output>{valid?<><strong>{t('Votre exercice','Your exercise')}</strong>{values.map((x,k)=><div className="print-o7" key={k}>{labels[k]} · {x} $</div>)}{result().map((x,k)=><div key={k}>{x}</div>)}<p>{data[n][4+j] as string}</p></>:n===0?t('Entrez deux montants valides. Le prix ne doit pas dépasser le compte dans cet exemple.','Enter two valid amounts. The price cannot exceed the account balance in this example.'):t('Vérifiez les montants. Chaque limite doit dépasser zéro et couvrir le solde.','Check amounts. Each limit must be positive and cover its balance.')}</output>
 {valid&&(n!==3||checked.length===3)&&<button onClick={()=>window.print()}>{t('Imprimer ma fiche','Print my worksheet')}</button>}
 <button onClick={()=>{set(start);pick(0);check([])}}>{t('Recommencer','Start over')}</button>
 <p><a href={data[n][1] as string} target="_blank" rel="noreferrer">{n===1?'Office de la protection du consommateur':t('Agence de la consommation en matière financière du Canada','Financial Consumer Agency of Canada (French)')}</a></p></>
}
