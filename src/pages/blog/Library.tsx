import React,{useState,useEffect,useRef} from 'react'
import Lesson,{title,routes,lessonText} from './Lessons'
import './Library.css'

const themes=[
 ['Préparer ma retraite','Planning retirement',[1,2,5,10,12,15,24,25]],
 ['Budget quotidien','Everyday spending',[3,8,9,13,14,17,18,21,22,23]],
 ['Maison et voiture','Home and car',[4,7,11,26,27,28,29]],
 ['Crédit et dettes','Credit and debt',[30,31,32,33,34,35]],
 ['Fraude et autonomie','Fraud and independence',[36,37,38,39,40]],
 ['Proches et imprévus','Family and the unexpected',[6,16,19,20,41,42,43,44,45,46,47,48,49,50]]
] as const
const paths:[string,string,number[]][]=[
 ['Je pars bientôt à la retraite','I’m retiring soon',[1,9,21,5]],
 ['Mon budget est serré','Money is tight',[21,22,13,32,33]],
 ['Je pense déménager','I might move',[7,4,27,11]],
 ['Je crains une fraude','I suspect a scam',[40,36,37,38,39]],
 ['Je prends soin d’un proche','I care for someone',[41,42,43,44,45]],
 ['Je prépare ma famille à une absence','Planning for my absence',[46,47,48,49,50]]]
const kits=[
 ['Prévention des fraudes','Fraud prevention','Fiches-prevention-FR.pdf','Safety-cards-EN.pdf',36],
 ['Relais familial','Family backup','Relais-familial-FR.pdf','Family-backup-EN.pdf',46],
 ['Entraide familiale','Family support','Entraide-FR.pdf','Helping-EN.pdf',41]
] as const
const searchHints:Record<number,string>={
1:'quand partir retraite calendrier cinq ans checklist',4:'résidence aînés rpa logement loyer assisted living',7:'déménager quartier maison',11:'loyer logement partager colocation rent',12:'temps partiel retraite progressive travailler part time',13:'facture annuelle assurance',16:'papiers documents classer trouver',19:'voyage étranger portugal assurance winter abroad',20:'veuvage décès conjoint mourir perte widow death died spouse',21:'manque argent boucler fins mois budget tight bills',22:'prélèvement automatique abonnement recurring payments',23:'imprévu urgence réparation frigo panne',24:'ontario rrq rpc emploi',26:'hypothèque renouveler taux hausse mortgage rate',27:'maison vendre pénalité hypothécaire sell home house selling',29:'auto louer location acheter véhicule lease car',32:'carte crédit payer minimum relevé',34:'erreur dossier equifax transunion',35:'cote crédit score',36:'arnaque fraude appel banque nip téléphone suspect scam bank pin',37:'fraude petit fils enfant argent urgence arnaque grandchild scam',38:'sms hameçonnage texto amende lien phishing text',39:'abus maltraitance pression famille argent',40:'fraude arnaque victime argent envoyé virement perdu scam transfer sent money',42:'médecin rendez vous accompagner',44:'transport conduire retour',45:'épuisement aidant répit souffler caregiver respite',46:'hospitalisé hôpital absence urgence prévenir hospital contact',48:'facture absence prélèvement',49:'chien chat animal nourrir dog cat pet',50:'tester plan famille'}
const norm=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const all=routes.map((_,i)=>i+1)
const theme=(id:number)=>themes.find(x=>(x[2] as readonly number[]).includes(id))!
const key='mpr.library.v1'
function read(){
 try{const p=JSON.parse(localStorage.getItem(key)||'{}')
 return {done:all.filter(x=>Array.isArray(p.done)&&p.done.includes(x)),last:all.includes(p.last)?p.last:0}}catch{return {done:[] as number[],last:0}}
}
export default function Library({initialEnglish=false,files={},art='/horizon-2.svg',offline=false}:{initialEnglish?:boolean;files?:Record<string,string>;art?:string;offline?:boolean}){
 const [en,E]=useState(initialEnglish),[p,P]=useState(read),[warn,W]=useState(false)
 const [custom,U]=useState<number[]>(()=>{try{const a=JSON.parse(localStorage.getItem(key+'.path')||'[]');return Array.isArray(a)?Array.from(new Set<number>(a.filter((k:number)=>Number.isInteger(k)&&k>=0&&k<paths.length))):[]}catch{return []}})
 useEffect(()=>{try{localStorage.setItem(key+'.path',JSON.stringify(custom))}catch{W(true)}},[custom])
 const [view,V]=useState(0),[id,I]=useState(0),[query,Q]=useState(''),[cat,C]=useState(-1),[path,H]=useState(-1),[todo,T]=useState(false)
 const root=useRef<HTMLDivElement>(null),position=useRef(0)
 const j=en?1:0,t=(fr:string,eng:string)=>en?eng:fr
 const url=(s:string)=>(offline?'https://monplanretraite.ca':'')+s
 function save(x:typeof p){P(x);try{localStorage.setItem(key,JSON.stringify(x));W(false)}catch{W(true)}}
 function top(){requestAnimationFrame(()=>{root.current?.focus({preventScroll:true});window.scrollTo(0,0)})}
 function open(k:number){if(!id)position.current=window.scrollY;I(k);save({...p,last:k});top()}
 function back(){I(0);requestAnimationFrame(()=>{root.current?.focus({preventScroll:true});window.scrollTo(0,position.current)})}
 function clear(){Q('');C(-1);H(-1);T(false)}
 function tab(k:number){V(k);I(0);clear();top()}
 useEffect(()=>{const esc=(e:KeyboardEvent)=>{if(e.key==='Escape'&&id)back()};window.addEventListener('keydown',esc);return()=>window.removeEventListener('keydown',esc)},[id])
 const tokens=norm(query).split(' ').filter(x=>!('je me ma mes mon le les la des pour une est jai qui que avec comment dois faire dans par sur ai un du ou de the my how can want need and to what do'.split(' ').includes(x))&&(x.length>2||/^\d+$/.test(x)))
 function score(k:number){
 const h=norm(title(k-1,en)),hint=norm(searchHints[k]||''),body=norm(lessonText(k-1,en)+' '+theme(k)[j]+' '+routes[k-1].join(' '))
 return tokens.reduce((s,w)=>s+(/^\d+$/.test(w)?(+w===k?100:0):hint.includes(w)?6:h.includes(w)?5:body.includes(w)?1:0),0)
 }
 const tracks=custom.length?[...paths,[t('Mon parcours','My path'),t('Mon parcours','My path'),Array.from(new Set(custom.flatMap(k=>paths[k][2])))] as [string,string,number[]]]:paths
 const order=path>=0?tracks[path][2]:all
 const results=order.filter(k=>(cat<0||themes[cat]===theme(k))&&(!todo||!p.done.includes(k))&&(!tokens.length||score(k)>0)).sort((a,b)=>score(b)-score(a))
 const sequence=path>=0?order:view===3?p.done:todo?all.filter(k=>k===id||results.includes(k)):results.includes(id)?results:all
 const next=sequence.includes(id)?sequence[sequence.indexOf(id)+1]:undefined
 const done=p.done.includes(id)
 const count=(view===3?p.done:results).length
 const titleFor=(k:number)=>title(k-1,en)
 const number=(k:number)=>String(k).padStart(2,'0')
 const lang=<button className="libbtn" onClick={()=>E(!en)}>{t('English','Français')}</button>
 const linkProps=offline?{target:'_blank',rel:'noreferrer'}:{}
 return <div className="lib12" ref={root} tabIndex={-1} lang={t('fr-CA','en-CA')}>
 <div className="libtop"><strong>MonPlanRetraite<span>.ca</span></strong>{id>0&&<button className="libbtn" onClick={back}>← {t('Retour à la liste','Back to list')}</button>}{lang}</div>
 {warn&&<p role="alert">{t('Progression temporaire. Le navigateur ne peut pas la conserver.','Temporary progress. Your browser cannot save it.')}</p>}
 {id>0?<><div className="librow"><b>{path>=0?tracks[path][j]:theme(id)[j]}</b><span>{p.done.length} / 50 {t('terminées','completed')}</span></div>
 <Lesson key={id} i={id-1} en={en}/>
 <div className="libfoot"><button className="libbtn main" aria-pressed={done} onClick={()=>save({...p,done:done?p.done.filter(k=>k!==id):[...p.done,id]})}>{done?t('✓ Terminée · Annuler','✓ Completed · Undo'):t('Marquer comme terminée','Mark complete')}</button>
 {next&&<button className="libbtn" onClick={()=>open(next)}>{t('Suite','Next')} · {titleFor(next)} →</button>}
 <button className="libbtn" onClick={back}>← {t('Retour à la liste','Back to list')}</button>
 {!offline&&<a href={(en?'/en/blog/':'/blog/')+routes[id-1][j]}>{t('Lire l’article complet','Read full article')}</a>}</div></>:<>
 <div className="libhero" style={{backgroundImage:'linear-gradient(90deg,#0b3048 0%,#0b3048ed 31%,#0b304810 92%),url('+art+')'}}>
 <div className="libeyebrow">{t('Bibliothèque du lac','Lakeside library')}　 /　 50 {t('leçons','lessons')}</div>
 <h1>{t('Par où commencer?','Where should I start?')}</h1>
 <form role="search" onSubmit={e=>{e.preventDefault();V(0);C(-1);H(-1);T(false);document.getElementById('libresults')?.focus()}}>
 <input type="search" aria-label={t('Rechercher une leçon','Find a lesson')} value={query} placeholder={t('Ex. Je dois vendre ma maison','Try “I need to sell my home”')} onChange={e=>{Q(e.target.value);V(0);C(-1);H(-1);T(false)}}/>
 <button>{t('Chercher','Search')}</button></form>
 <div className="libexamples">{(en?['Budget','Mortgage','Scam','Caregiver']:['Budget','Hypothèque','Fraude','Proche aidant']).map(x=><button key={x} onClick={()=>{clear();Q(x);V(0)}}>{x}</button>)}</div></div>
 <div className="libprogress"><div><b>{t('Ma progression','My progress')} · {p.done.length} / 50</b><progress max="50" value={p.done.length} aria-label={t('Leçons terminées','Completed lessons')}/></div>
 {p.last>0?<button className="libbtn" onClick={()=>{if(custom.length&&tracks[paths.length][2].includes(p.last)){clear();H(paths.length);V(0)}open(p.last)}}>{t('Reprendre','Resume')} · {titleFor(p.last)} →</button>:<button className="libbtn" onClick={()=>tab(1)}>{t('Choisir mon parcours','Choose my path')} →</button>}</div>
 <nav className="libnav">{(en?['Lessons','Guided paths','Print sheets','My progress']:['Leçons','Parcours guidés','Fiches à imprimer','Mon suivi']).map((x,k)=><button key={k} aria-pressed={view===k} onClick={()=>tab(k)}>{x}</button>)}</nav>
 <div id="libresults" tabIndex={-1}>
 {view===1?<><h2>{t('Ma situation du moment','My situation today')}</h2><p>{t("Ouvrez un parcours ou combinez plusieurs situations. Votre sélection reste dans ce navigateur.","Open a path or combine situations. Your selection stays in this browser.")}</p><details className="libcustom"><summary>{t("Composer mon parcours","Build my path")}</summary>{paths.map((x,k)=><label key={k}><input type="checkbox" checked={custom.includes(k)} onChange={e=>U(e.target.checked?[...custom,k]:custom.filter(a=>a!==k))}/> {x[j]}</label>)}<button disabled={!custom.length} className="libbtn main" onClick={()=>{clear();H(paths.length);V(0)}}>{t("Voir ma sélection","See my selection")} · {custom.length?tracks[paths.length][2].length:0}</button></details><div className="libgrid">{paths.map(([fr,eng,ids],k)=><button key={fr} className="libcard" onClick={()=>{clear();H(k);V(0)}}><small>{ids.filter(x=>p.done.includes(x)).length} / {ids.length} {t('terminées','complete')}</small><strong>{en?eng:fr}</strong><span>{t('Voir le parcours','View path')} →</span></button>)}</div></>:view===2?<><h2>{t('Mes guides à imprimer','My printable guides')}</h2><div className="libgrid">{kits.map(x=>{
 const name=x[2+j] as string
 return <div className="libcard" key={name}><small>PDF · 5 pages</small><strong>{x[j]}</strong><a download={name} href={files[name]||'/fiches/'+name}>{t('Télécharger','Download')} ↓</a><button className="libbtn" onClick={()=>open(x[4] as number)}>{t('Première leçon','First lesson')} →</button></div>})}</div>
 <p>{t('Les exercices personnalisés se trouvent dans les leçons. Les guides ci-dessus se remplissent à la main.','Personalized exercises are inside the lessons. Fill in the guides above by hand.')}</p>
 <a className="libbtn main" {...linkProps} href={url(en?'/kit':'/trousse')}>{t('Découvrir la trousse familiale en ligne','Explore the family kit online')} →</a></>:<>
 {view===3&&<><h2>{t('Mes leçons terminées','Completed lessons')}</h2><p>{t('Marquez chaque leçon terminée au bas de la page. Ce suivi garde les parcours choisis et les numéros des leçons terminées et de la dernière ouverte dans ce navigateur. Il ne synchronise pas vos appareils.','Mark a lesson complete at the bottom. This browser remembers selected paths, completed lesson numbers and your last open lesson. Devices do not sync.')}</p><button className="libbtn" onClick={()=>{if(confirm(t('Effacer le suivi des leçons sur cet appareil?','Clear lesson progress on this device?'))){U([]);save({done:[],last:0})}}}>{t('Effacer mon suivi','Clear progress')}</button></>}
 {view===0&&(path>=0?<div className="librow"><h2>{tracks[path][j]}</h2><button className="libbtn" onClick={()=>tab(1)}>← {t('Autres parcours','Other paths')}</button></div>:<div className="librow"><select aria-label={t('Thème','Topic')} value={cat} onChange={e=>C(+e.target.value)}><option value="-1">{t('Tous les thèmes','All topics')}</option>{themes.map((x,k)=><option key={k} value={k}>{x[j]}</option>)}</select><label><input type="checkbox" checked={todo} onChange={e=>T(e.target.checked)}/> {t('À faire seulement','Unfinished only')}</label><button className="libbtn" onClick={clear}>{t('Tout afficher','Show all')}</button></div>)}
 <p role="status">{count} {count===1?t('leçon','lesson'):t('leçons','lessons')}{query?' · '+query:''}</p>
 <div className="libgrid">{(view===3?p.done:results).map(k=><button key={k} className="libcard" onClick={()=>open(k)}><small>{number(k)}　/　{theme(k)[j]}</small><strong>{titleFor(k)}</strong><span>{p.done.includes(k)?t('✓ Terminée · Revoir','✓ Complete · Review'):t('Ouvrir','Open')} →</span></button>)}</div>
 {!(view===3?p.done:results).length&&<button className="libbtn" onClick={()=>tab(0)}>{t('Voir les 50 leçons','See all 50 lessons')}</button>}</>}
 </div><div className="libfoot"><a {...linkProps} href={url(en?'/en/library':'/bibliotheque')}>{t('Les six fiches du lac en ligne','Six Lakeside worksheets online')}</a><a {...linkProps} href={url('/ecole/?lang='+(en?'en':'fr'))}>{t('École de la retraite en ligne','Retirement school online')}</a></div></>}
 </div>
}
