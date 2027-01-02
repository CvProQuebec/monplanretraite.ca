import React, {useState} from 'react'
import './ActionPlan.css'

type Pair = [string,string]
type Stage = {years:number; title:Pair; tasks:Record<string,Pair>}
const stages:Stage[] = [
 {years:5,title:['Faire le point','Take stock'],tasks:{
 spending:['Noter ce que je dépense chaque mois, y compris les factures annuelles divisées par 12.','List monthly spending, including annual bills divided by 12.'],
 income:['Rassembler mes relevés de retraite et noter mes sources de revenus prévues.','Gather pension statements and list my expected income sources.']}},
 {years:4,title:['Préparer mon budget','Build my budget'],tasks:{
 needs:['Séparer les dépenses essentielles des projets que je peux reporter.','Separate essential costs from plans I can postpone.'],
 gap:['Comparer mes revenus nets prévus à mes dépenses. Noter la différence.','Compare expected take-home income with expenses. Write down the difference.']}},
 {years:3,title:['Comparer mes options','Compare options'],tasks:{
 dates:['Demander des estimations de rente pour deux dates de départ possibles.','Request pension estimates for two possible retirement dates.'],
 choices:['Comparer les deux budgets et noter mes questions pour un rendez-vous.','Compare both budgets and write down questions for a meeting.']}},
 {years:2,title:['Essayer mon plan','Try my plan'],tasks:{
 trial:['Tester mon budget de retraite pendant un mois et noter les imprévus.','Try my retirement budget for one month and note unexpected costs.'],
 costs:['Prévoir les grosses dépenses, comme une réparation ou un déménagement.','List major expenses, such as repairs or a move.']}},
 {years:1,title:['Organiser mon départ','Prepare to retire'],tasks:{
 benefits:['Vérifier quand mes assurances au travail prennent fin et quelles options restent offertes.','Check when my workplace coverage ends and what options remain.'],
 calendar:['Confirmer les délais auprès de chaque régime et inscrire les demandes à mon agenda.','Confirm timelines with each plan and put application dates on my calendar.']}}
]
const key='mpr.fiveYears.v1'
type Plan={date:string; done:string[]}
function readPlan():Plan {
 try {
  const p=JSON.parse(localStorage.getItem(key)||'null')
  if(p && /^[1-9]\d{3}-(0[1-9]|1[012])$/.test(p.date)&&Array.isArray(p.done))return p
 }catch{}
 return {date:'',done:[]}
}
export function ActionPlan({en,steps,plan,save}:{en:boolean;steps:Stage[];plan:Plan;save:(p:Plan)=>void}){
 const t=(fr:string,eng:string)=>en?eng:fr
 const [year,month]=plan.date.split('-').map(Number)
 const fmt=new Intl.DateTimeFormat(en?'en-CA':'fr-CA',{month:'long',year:'numeric'})
 const all=steps.flatMap(s=>Object.entries(s.tasks))
 const left=all.filter(([id])=>!plan.done.includes(id))
 const n=all.length-left.length
 const now=new Date()
 const current=now.getFullYear()*12+now.getMonth()
 const past=year*12+month-1<current
 return <div>
 <div className="ap-summary" role="status"><strong>{t('Départ prévu','Target date')} · {fmt.format(new Date(year,month-1))}</strong>
 <span>{n} / {all.length} {t('étapes terminées','tasks complete')}</span>
 <progress aria-label={t('Progression','Progress')} value={n} max={all.length}/>
 {past?t('Ce mois est passé. Vous pouvez revoir le plan ou changer la date.','This month has passed. Review your plan or change the date.'):year*12+month-1-current<60?t('Pour les mois déjà passés, vérifiez ce qui reste à faire.','For past months, review any unfinished tasks.'):null}
 </div>
 {steps.map(s=><section key={s.years}>
 <h3><span>{fmt.format(new Date(year-s.years,month-1))}</span>{s.title[+en]}</h3>
 {Object.entries(s.tasks).map(([id,label])=><label key={id}><input type="checkbox" checked={plan.done.includes(id)} onChange={e=>save({...plan,done:e.target.checked?[...plan.done,id]:plan.done.filter(k=>k!==id)})}/>{label[+en]}</label>)}
 </section>)}
 <div className="ap-next" role="status"><strong>{left.length?t('Prochaine étape','Next step'):t('Les dix étapes sont terminées.','All ten tasks are complete.')}</strong> {left.length?left[0][1][+en]:t('Relisez votre budget et confirmez vos dates avant le départ.','Review your budget and confirm your dates before retiring.')}</div>
 </div>
}
export default function FiveYears({en}:{en:boolean}){
 const t=(fr:string,eng:string)=>en?eng:fr
 const [plan,set]=useState(readPlan)
 const [draft,edit]=useState(plan.date)
 const [error,warn]=useState(false)
 function save(p:Plan){
  set(p)
  try{if(p.date)localStorage.setItem(key,JSON.stringify(p));else localStorage.removeItem(key);warn(false)}catch{warn(true)}
 }
 return <section className="apr" aria-labelledby="ap-title">
 <div className="ap-head"><b>MONPLANRETRAITE.CA　 /　 {t('MON CALENDRIER','MY CALENDAR')}</b>
 <h2 id="ap-title">{t('Mes cinq années avant la retraite','My five years before retirement')}</h2></div>
 <div className="ap-inner">
 <div className="ap-screen">
 <p>{t('Choisissez un mois de départ. Vous obtiendrez deux tâches par année. Par exemple, pour un départ en juin 2032, le plan débute en juin 2027.','Choose a retirement month to get two tasks per year. For example, if you retire in June 2032, your plan starts in June 2027.')}</p>
 <form onSubmit={e=>{e.preventDefault();save({...plan,date:draft})}}>
 <label htmlFor="ap-date">{t('Mois de départ prévu','Planned retirement month')}</label>
 <div><input id="ap-date" type="month" required min="1905-01" max="9999-12" placeholder={t('AAAA-MM','YYYY-MM')} pattern="(190[5-9]|19[1-9][0-9]|[2-9][0-9]{3})-(0[1-9]|1[012])" value={draft} onChange={e=>edit(e.target.value)}/>
 <button>{plan.date?t('Mettre à jour','Update plan'):t('Créer mon calendrier','Create my plan')}</button></div></form>
 <p role="status">{error?t('Enregistrement impossible. Imprimez votre plan avant de fermer cette page.','Cannot save. Print your plan before closing this page.'):t('Votre mois et vos cases cochées restent dans ce navigateur sur cet appareil. Sur un appareil partagé, effacez le plan après usage.','Your month and check marks stay in this browser on this device. On a shared device, clear your plan after use.')}</p>
 {plan.date&&draft!==plan.date&&<p role="alert">{t('Appliquez la nouvelle date pour déplacer les étapes. Les cases cochées seront conservées.','Apply the new date to shift the timeline. Your check marks will be kept.')}</p>}
 </div>
 {plan.date&&<><ActionPlan en={en} steps={stages} plan={plan} save={save}/>
 <p>{t('Ces mois sont des repères. Vérifiez les dates officielles auprès de chaque régime.','These months are planning prompts. Check official dates with each plan.')}</p>
 <div className="ap-screen ap-actions"><button disabled={draft!==plan.date} onClick={()=>window.print()}>{t('Imprimer mon plan','Print my plan')}</button>
 <button onClick={()=>{if(window.confirm(t('Effacer le mois et toutes les cases cochées de ce navigateur?','Clear the month and all check marks from this browser?'))){save({date:'',done:[]});edit('')}}}>{t('Effacer mon plan','Clear my plan')}</button></div></>}
 </div></section>
}
