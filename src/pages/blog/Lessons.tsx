import o11 from './o11.json'
import {BackupTask} from './BackupTask'
import o10 from './o10.json'
import {FamilyTask} from './FamilyTask'
import o9 from './o9.json'
import {SafetyTask,SafetyIntro} from './SafetyTask'
import o8 from './o8.json'
import {CreditTask} from './CreditTask'
import o7 from './o7.json'
import {MoneyTask} from './MoneyTask'
import {daily,DailyTask} from './DailyTask'
import {cases,CaseTask} from './CaseTask'
import {stories,Practice} from './Practice'
import {nextLessons,NextExercise} from './NextLessons'
import React,{useState} from 'react'
import FiveYears from './FiveYears'
import './Lessons.css'

export const routes=[
['cinq-dernieres-annees-avant-retraite-checklist','five-years-before-retirement-checklist'],
['que-faire-quand-un-conjoint-veut-partir-avant-l-autre','retirement-timing-couples'],
['les-activites-gratuites-ou-peu-couteuses-pour-les-retraites','free-or-low-cost-activities-for-retirees'],
['rester-chez-soi-ou-aller-en-residence-planifier-les-couts','staying-home-residence'],
['comment-choisir-un-conseiller-financier-de-confiance','financial-advisor']]
routes.push(...[["comment-rester-actif-et-en-sante-a-la-retraite","staying-active-healthy-retirement"],["demenager-a-la-retraite-les-pour-et-les-contre","moving-retirement"],["comment-la-hausse-du-cout-de-la-vie-affecte-votre-retraite","cost-of-living-retirement"],["budget-retraite-ce-qui-change-vraiment","retirement-budget-what-really-changes"],["planifier-la-retraite-en-couple-eviter-les-surprises","couple-retirement-planning"]])
const lessons=[
[`Ma retraite dans cinq ans|Par où commencer?|Lucie veut partir en juin 2032. Elle ne sait pas quoi faire cette semaine. En remontant cinq ans dans le calendrier, elle trouve un premier geste simple.|Les trois repères de Lucie|Juin 2027~Noter ses dépenses|Juin 2029~Comparer deux dates|Juin 2031~Vérifier ses assurances|Créez votre calendrier|Marc vise septembre 2034. Quand commence son plan de cinq ans?|Septembre 2028|Septembre 2029|Septembre 2030|Retirez cinq ans à 2034. Vous arrivez en 2029, au même mois.`,
`Five years to retirement|Where do I start?|Lucie wants to retire in June 2032. What can she do this week? Counting back five years gives her a place to start.|Three milestones for Lucie|June 2027~Track expenses|June 2029~Compare two dates|June 2031~Check coverage|Create your calendar|Marc plans to retire in September 2034. When does his five-year plan start?|September 2028|September 2029|September 2030|Count back five years from 2034. You land in 2029, in the same month.`],
[`Deux personnes, deux dates|Et si on part à des moments différents?|Jean aimerait partir avant Sam. Ils veulent savoir combien de temps ils auront des horaires différents. Ils comparent leurs dates avant de décider.|Le calendrier de Jean et Sam|Juin 2030~Jean quitte son emploi|Juin 2031~Sam quitte son emploi|12 mois~Un seul travaille encore|Comparez vos dates|Si Jean part en mars et Sam en novembre de la même année, quel est l’écart?|8 mois|9 mois|11 mois|De mars à avril, il y a un mois. De mars à novembre, il y en a huit.`,
`Two people, two dates|What if we retire at different times?|Jean would like to retire before Sam. They compare dates to see how long they would have different schedules.|Jean and Sam’s timeline|June 2030~Jean retires|June 2031~Sam retires|12 months~Only one is still working|Compare your dates|If Jean retires in March and Sam in November of the same year, what is the gap?|8 months|9 months|11 months|March to April is one month. March to November is eight.`],
[`Sortir sans trop dépenser|Combien coûte vraiment une sortie?|Denise a 10 $ pour sa sortie. Une activité gratuite peut quand même coûter un peu d’argent si elle doit prendre l’autobus.|Un samedi à la bibliothèque|Entrée~0 $|Transport aller-retour~6 $|Reste sur 10 $~4 $|Trouvez une idée de sortie|Vous avez 12 $. L’entrée coûte 8 $ et le trajet complet coûte 5 $. Que reste-t-il?|4 $|1 $|Il manque 1 $|Le total est de 13 $. Il dépasse le budget de 1 $.`,
`Going out on a budget|What does an outing really cost?|Denise has $10 for an outing. Even a free event may cost something if she takes the bus.|A Saturday at the library|Admission~$0|Round trip~$6|Left from $10~$4|Find an outing|You have $12. Admission is $8 and the round trip is $5. What is left?|$4|$1|You are $1 short|The total is $13. That is $1 over budget.`],
[`Chez moi ou en résidence?|Que comprend le prix annoncé?|Louise compare deux logements. Les repas sont inclus dans l’un des prix. Pour comparer le même panier, elle ajoute seulement les frais qui restent à payer.|Un exemple fictif par mois|Chez elle~1 400 $ + 500 $ + 200 $|Résidence~2 100 $ + 0 $ + 150 $|Écart~150 $ par mois|Comparez trois postes de dépenses|Le loyer de 2 000 $ inclut les repas. Le ménage coûte 80 $ de plus. Quel total inscrire?|2 000 $|2 080 $|2 580 $|Ajoutez le ménage une seule fois. Le prix des repas est déjà compris.`,
`Home or residence?|What does the price include?|Louise compares two homes. One price includes meals. To compare the same services, she adds only costs still payable.|A fictional monthly example|Home~$1,400 + $500 + $200|Residence~$2,100 + $0 + $150|Difference~$150 per month|Compare three expense categories|Rent of $2,000 includes meals. Cleaning costs an extra $80. What is the total?|$2,000|$2,080|$2,580|Add cleaning once. Meals are already included.`],
[`Mon premier rendez-vous|Que voulez-vous savoir en repartant?|René rencontre une conseillère. Il veut comprendre ce qu’elle fera pour lui et ce qu’il paiera. Il prépare des questions courtes pour pouvoir comparer les réponses.|Du sujet à la question|Services~Que ferez-vous pour moi?|Frais~Qui vous paie et combien?|Suivi~Quand nous reverrons-nous?|Préparez votre aide-mémoire|On vous dit que le premier rendez-vous est gratuit. Que savez-vous sur les frais futurs?|Je dois encore les demander|Tout sera gratuit|Ils sont fixes|La réponse concerne seulement le premier rendez-vous. Demandez le détail des frais à venir par écrit.`,
`My first meeting|What do you want to learn?|René is meeting an advisor. He wants to know what she will do and what he will pay. Short questions will help him compare answers.|From topic to question|Services~What will you do for me?|Fees~Who pays you and how much?|Follow-up~When will we meet again?|Prepare your question list|You learn the first meeting is free. What do you know about future fees?|I still need to ask|Everything is free|They are fixed|The answer only covers the first meeting. Ask for a written breakdown of future costs.`]]
routes.push(...[["retraite-en-solo-au-canada-les-vrais-chiffres-et-defis","retiring-single-in-canada-real-numbers-challenges"],["retraite-complete-ou-retraite-partielle-les-avantages-de-chaque-option","full-retirement-or-partial-retirement-the-advantages-of-each-option"],["creer-un-budget-realiste-pour-ses-premieres-annees-de-retraite","creating-realistic-budget-first-years-retirement"],["ou-trouver-de-l-aide-gratuite-pour-planifier-sa-retraite","free-retirement-help"],["les-calculateurs-en-ligne-lesquels-utiliser-et-comment","online-calculators"]])
routes.push(...[["les-documents-importants-a-garder-pour-sa-retraite","important-retirement-documents"],["gerer-l-anxiete-face-a-l-argent-a-la-retraite","managing-retirement-money-anxiety"],["les-soins-de-sante-a-la-retraite-a-quoi-s-attendre","healthcare-retirement"],["prendre-sa-retraite-a-l-etranger-impact-sur-vos-pensions-canadiennes","retiring-abroad-impact-on-your-canadian-pensions"],["veuvage-gerer-ses-finances-apres-le-deces-du-conjoint","widowhood-finances"]])
routes.push(...[["de-combien-d-argent-ai-je-vraiment-besoin-calculer-ses-besoins-sans-se-casser-la-tete","retirement-money-needs"],["faut-il-rembourser-ses-dettes-avant-la-retraite","debt-retirement"],["comment-eviter-les-7-pieges-les-plus-courants-de-la-retraite","retirement-traps-avoid"],["que-faire-si-vous-avez-travaille-au-quebec-et-dans-une-autre-province","work-quebec-other-provinces"],["pourquoi-les-femmes-ont-souvent-moins-d-argent-a-la-retraite","women-retirement"]])
lessons.push(...nextLessons,...stories,...cases,...daily)
routes.push(...o7.map(row=>row[0] as string[]))
lessons.push(...o7.map(row=>row.slice(2,4) as string[]))
routes.push(...o8.map(row=>row[0] as string[]))
lessons.push(...o8.map(row=>row.slice(2,4) as string[]))
routes.push(...o9.map(row=>row[0] as string[]))
lessons.push(...o9.map(row=>row.slice(2,4) as string[]))
routes.push(...o10.map(row=>row[0] as string[]))
lessons.push(...o10.map(row=>row.slice(2,4) as string[]))
routes.push(...o11.map(row=>row[0] as string[]))
lessons.push(...o11.map(row=>row.slice(2,4) as string[]))
export function lessonText(i:number,en:boolean){return lessons[i][+en].split('|').slice(0,8).join(' ')}
export function title(i:number,en:boolean){return lessons[i][+en].split('|')[0]}
type Props={i:number;en:boolean}
function Exercise({i,en}:Props){
 const t=(a:string,b:string)=>en?b:a
 const [dates,D]=useState(['2030-06','2031-06'])
 const [values,V]=useState(['1400','500','200','2100','0','150'])
 const [budget,B]=useState('10'),[interest,I]=useState(0),[chosen,C]=useState<number[]>([])
 const money=(n:number)=>new Intl.NumberFormat(en?'en-CA':'fr-CA',{style:'currency',currency:'CAD'}).format(n)
 if(!i)return <FiveYears en={en}/>
 if(i===1){
 const months=dates.map(x=>/^\d{4}-(0[1-9]|1[012])$/.test(x)?Number(x.slice(0,4))*12+Number(x.slice(5)):NaN)
 const gap=months[1]-months[0]
 return <><p>{t('Changez un mois, puis essayez un départ ensemble.','Change a month, then try retiring together.')}</p>{dates.map((x,k)=><label key={k}>{t('Départ de la personne ','Person ')+('AB'[k])+(en?' retirement date':'')}<input type="month" placeholder={t('AAAA-MM','YYYY-MM')} value={x} onChange={e=>D(dates.map((d,j)=>j===k?e.target.value:d))}/></label>)}
 <output>{!Number.isFinite(gap)?t('Entrez les deux mois.','Enter both months.'):!gap?t('Même mois de départ.','Same retirement month.'):(gap>0?'A':'B')+t(' part en premier. Écart de ',' retires first. Gap in months: ')+Math.abs(gap)+t(' mois.','')}</output>
 <button onClick={()=>D([dates[0],dates[0]])}>{t('Aligner B sur A','Match B to A')}</button></>
 }
 if(i===2){
 const ideas=[['Balade au parc','Park walk',0,1],['Jardin botanique','Botanical garden',12,1],['Club de lecture','Book club',0,2],['Atelier photo','Photo workshop',8,2],['Café entre amis','Coffee with friends',5,3],['Jeux de société','Board games',0,3]] as const
 const matches=ideas.filter(a=>(!interest||interest===a[3])&&a[2]<=Number(budget))
 return <><p>{t('Prix fictifs par personne. Déduisez le transport avant d’indiquer votre budget.','Sample prices per person. Subtract travel costs before entering your budget.')}</p>
 <label>{t('Budget disponible ($)','Available budget ($)')}<input type="number" min="0" value={budget} onChange={e=>B(e.target.value)}/></label>
 <label>{t('Mes intérêts','My interests')}<select value={interest} onChange={e=>I(+e.target.value)}>{(en?['All','Outdoors','Culture','Social']:['Tous','Plein air','Culture','Rencontres']).map((x,j)=><option key={j} value={j}>{x}</option>)}</select></label>
 <output>{!budget||+budget<0?t('Inscrivez zéro ou plus.','Enter zero or more.'):matches.map(a=><div key={a[0]}>{a[+en]} · {money(a[2])}</div>)}</output></>
 }
 if(i===3){
 const valid=values.every(x=>x!==''&&+x>=0&&+x<=1000000)
 const sums=[0,3].map(j=>values.slice(j,j+3).reduce((a,x)=>a+Math.round(+x*100),0)/100)
 return <><p>{t('Modifiez les exemples mensuels. Inscrivez 0 si le service est inclus. Ajoutez les autres frais à votre budget avant de décider.','Edit the monthly examples. Enter 0 for included services. Consider other costs before deciding.')}</p>
 {[t('Chez moi','Home'),t('Résidence','Residence')].map((x,j)=><fieldset key={j}><legend>{x}</legend>{[t('Logement','Housing'),t('Repas','Meals'),t('Services','Services')].map((y,k)=><label key={k}>{y} ($)<input type="number" step=".01" min="0" max="1000000" value={values[j*3+k]} onChange={e=>V(values.map((v,n)=>n===j*3+k?e.target.value:v))}/></label>)}{valid&&<strong>{money(sums[j])}</strong>}</fieldset>)}
 <output>{valid?t('Écart mensuel pour ces trois postes','Monthly difference for these items')+' · '+money(Math.abs(sums[1]-sums[0])):t('Remplissez chaque case de 0 à 1 000 000.','Fill each field from 0 to 1,000,000.')}</output></>
 }
 const questions=en?['Which services are included?','How can I verify your registration?','Who pays you?','What will I pay in total each year?','What alternatives will we compare?','When will we review my plan?']:['Quels services sont inclus?','Comment vérifier votre inscription?','Qui vous paie?','Combien vais-je payer en tout chaque année?','Quelles options allons-nous comparer?','Quand reverrons-nous mon plan?']
 return <><p>{t('Cochez les questions à emporter. Votre sélection reste ici jusqu’à la fermeture de la leçon.','Choose questions to take along. Your selection lasts until you leave this lesson.')}</p>{questions.map((x,j)=><label key={j}><input type="checkbox" checked={chosen.includes(j)} onChange={e=>C(e.target.checked?[...chosen,j]:chosen.filter(k=>k!==j))}/>{x}</label>)}
 <output>{chosen.length?t('À emporter','Take along'):t('Choisissez une question.','Choose a question.')}{chosen.map(j=><div key={j}>• {questions[j]}</div>)}</output>
 {!!chosen.length&&<button onClick={()=>window.print()}>{t('Imprimer ma liste','Print my list')}</button>}</>
}
export default function Lesson({i,en}:Props){
 const [answer,A]=useState(-1)
 const a=lessons[i][+en].split('|'), right=[1,0,2,1,0,2,1,0,2,1,0,2,1,2,0,1,0,2,1,0,2,0,1,2,0,1,0,2,1,0,1,2,0,1,2,1,0,2,1,0,1,0,2,0,1,0,2,1,0,2][i]
 const steps=en?['Explain','Show','Do','Check']:['Expliquer','Montrer','Faire','Vérifier']
 return <div className="o2" lang={en?'en-CA':'fr-CA'}>
 <div className="o2top"><b>{en?'Retirement, made simple':'La retraite, simplement'} · {String(i+1).padStart(2,'0')}</b><h2>{a[0]}</h2></div>
 {i>=45?<div className="o9intro"><b>{en?"If something happened to me tomorrow…":"Si quelque chose m’arrivait demain…"}</b></div>:i>=40?<div className="o9intro"><b>{en?"Helping each other as a family":"S’entraider en famille"}</b></div>:i>=35&&<SafetyIntro i={i} en={en}/>}
 {[1,3,7,8].map((n,j)=><section className={'o2card s'+j} key={j}>
 <b>0{j+1}　/　{steps[j]}</b><h3>{a[n]}</h3>
 {j===0?<p>{a[2]}</p>:j===1?a.slice(4,7).map(x=>{const [l,r]=x.split('~');return <div className="o2row" key={l}><strong>{l}</strong><span>{r}</span></div>}):j===2?(i<5?<Exercise i={i} en={en}/>:i>=45?<BackupTask i={i} en={en}/>:i>=40?<FamilyTask i={i} en={en}/>:i>=35?<SafetyTask i={i} en={en}/>:i>=30?<CreditTask i={i} en={en}/>:i>=25?<MoneyTask i={i} en={en}/>:i>=20?<DailyTask i={i} en={en}/>:i>=15?<CaseTask i={i} en={en}/>:i>=10?<Practice i={i} en={en}/>:<NextExercise i={i} en={en}/>):<>
 {a.slice(9,12).map((x,k)=><button key={k} aria-pressed={answer===k} onClick={()=>A(k)}>{x}</button>)}
 <div role="status">{answer>=0&&<output>{answer===right?(en?'Correct! ':'Bravo! '):(en?'Try again. ':'Essayez encore. ')}{a[12]}</output>}</div></>}
 </section>)}</div>
}
