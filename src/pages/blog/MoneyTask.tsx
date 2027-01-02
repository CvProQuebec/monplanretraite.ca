import React,{useState} from 'react'
import data from './o7.json'
const initial=[[1100,1450,420],[475000,85000,8000,22000],[200,125,3],[600,0,12000,400,0],[3000,800,5000]]
const labels=[
[['Paiement actuel','Nouveau paiement','Reste mensuel actuel'],['Current payment','New payment','Current monthly surplus']],
[['Prix de vente','Solde hors pénalité','Pénalité estimée','Autres frais'],['Sale price','Balance excluding penalty','Estimated penalty','Other costs']],
[['Reste mensuel actuel','Supplément par mois','Années avant le départ'],['Monthly surplus','Extra per month','Years until retirement']],
[['Achat par mois','Achat · autres coûts','Revente estimée','Location par mois','Location · autres coûts'],['Purchase per month','Purchase · other costs','Estimated resale','Lease per month','Lease · other costs']],
[['Limite actuelle','Solde utilisé','Hausse proposée'],['Current limit','Balance used','Proposed increase']]]
export function MoneyTask({i,en}:{i:number;en:boolean}){
 const n=i-25,j=+en,t=(a:string,b:string)=>en?b:a
 const [v,set]=useState(initial[n].map(String))
 const ok=v.every((x,k)=>n===2&&k===2?/^([1-9]|[1-4]\d|50)$/.test(x):/^\d{1,8}([.,]\d{1,2})?$/.test(x))
 const [a,b,c,d,e]=v.map(x=>Math.round(Number(x.replace(',','.'))*100))
 const money=(x:number)=>new Intl.NumberFormat(en?'en-CA':'fr-CA',{style:'currency',currency:'CAD'}).format(x/100)
 const left=(x:number)=>(x<0?t('Il manque ','Short by '):t('Il reste ','Left over '))+money(Math.abs(x))
 const buy=48*a+b-c,lease=48*d+e
 const result=()=>{
 switch(n){
 case 0:return [t('Variation par mois','Monthly change')+' · '+money(b-a),t('Sur 12 mois','Over 12 months')+' · '+money(12*(b-a)),left(c+a-b)+t(' par mois',' per month')]
 case 1:return [t('Total à déduire','Total deductions')+' · '+money(b+c+d),left(a-b-c-d)]
 case 2:return [t('Supplément annuel','Yearly extra')+' · '+money(b*12),t('Total des suppléments','Total extra payments')+' · '+money(b*12*(c/100)),left(a-b)+t(' par mois',' per month')]
 case 3:return [t('Achat net','Net purchase')+' · '+money(buy),t('Location','Lease')+' · '+money(lease),buy===lease?t('Coûts égaux','Equal costs'):(buy<lease?t('Achat','Purchase'):t('Location','Lease'))+' · '+money(Math.abs(buy-lease))+t(' de moins',' less')]
 default:return [t('Crédit disponible avant','Available credit before')+' · '+money(a-b),t('Après la hausse','After increase')+' · '+money(a+c-b),t('Solde inchangé','Unchanged balance')+' · '+money(b),t('Revenu supplémentaire','Additional income')+' · '+money(0)]
 }}
 const valid=ok&&!(n===4&&b>a)
 return <><p>{t('Exemple fictif en dollars canadiens. ','Fictional example in Canadian dollars. ')}{[
 t('Comparez deux paiements mensuels. Le reste actuel tient déjà compte du premier paiement.','Compare monthly payments. The current surplus already accounts for the first payment.'),
 t('Estimation avant impôts éventuels et déménagement. Entrez la pénalité fournie par le prêteur.','Estimate before any taxes or moving expenses. Enter the penalty quoted by your lender.'),
 t('Choisissez de 1 à 50 années entières. Le supplément reste constant. Ce calcul ne prédit pas la fin du prêt.','Choose 1 to 50 whole years. The extra amount stays constant. This does not predict a payoff date.'),
 t('48 paiements taxes comprises, achat entièrement payé, location sans rachat. Ajoutez les mises de fonds et frais non inclus une seule fois dans les autres coûts sur 48 mois.','48 payments including taxes, purchase fully paid, lease returned. Include down payments and any costs outside the payments once in other costs over 48 months.'),
 t('Sans achat, frais ni paiement entre les deux situations. Pour cet exemple, le solde ne dépasse pas la limite actuelle.','No purchases, fees or payments between scenarios. This example assumes the balance does not exceed the current limit.')][n]}</p>
 {labels[n][j].map((x,k)=><label key={k}>{x}{n===2&&k===2?'':' ($)'}<input inputMode="decimal" style={{width:155}} value={v[k]} onChange={ev=>set(v.map((val,index)=>index===k?ev.target.value:val))}/></label>)}
 <output>{valid?<><strong>{t('Votre scénario','Your scenario')}</strong>{v.map((x,k)=><div className="print-o7" key={k}>{labels[n][j][k]} · {x}</div>)}{result().map((r,k)=><div key={k}>{r}</div>)}<p>{data[n][4+j] as string}</p></>:!ok?t('Vérifiez chaque case. Utilisez des montants positifs ou nuls sans espaces et au plus deux décimales.','Check each field. Use non-negative amounts without spaces and at most two decimals.') :t('Le solde dépasse la limite actuelle. Vérifiez les montants.','Balance exceeds the current limit. Check amounts.')}</output>
 {valid&&<button onClick={()=>window.print()}>{t('Imprimer mon scénario','Print my scenario')}</button>}<button onClick={()=>set(initial[n].map(String))}>{t('Revoir l’exemple','Reset example')}</button>
 <p><a href={data[n][1] as string} target="_blank" rel="noreferrer">{n<3?t('Agence de la consommation en matière financière du Canada','Financial Consumer Agency of Canada (French)'):t('Office de la protection du consommateur','Quebec consumer protection office (French)')}</a></p></>
}
