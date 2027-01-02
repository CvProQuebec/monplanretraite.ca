import React from 'react';
import './Offers.css';
const guides=[
['Budget modeste','Small budget','/planification-depenses','/expense-planning',['Lister mes dépenses fixes','Noter les dépenses annuelles','Tester un mois plus coûteux'],['List fixed costs','Note annual bills','Try a higher-cost month']],
['Mes revenus','My income','/gratuit/revenus','/free/income',['Retrouver mes relevés de rente','Noter les dates de versement','Distinguer les montants bruts et nets'],['Find pension statements','Note payment dates','Separate gross and net amounts']],
['Mes abonnements','My subscriptions','/gratuit/prelevements','/free/payments',['Repérer les paiements récurrents','Vérifier les renouvellements','Identifier les services inutilisés'],['Find recurring payments','Check renewals','Identify unused services']],
['Préparer un rendez-vous','Prepare for a meeting','/gratuit/frais','/free/fees',['Écrire mes trois questions','Rassembler mes relevés','Demander comment les frais sont calculés'],['Write down three questions','Gather statements','Ask how fees are calculated']],
['Mes proches','My family','/gratuit/proches','/free/family',['Choisir une personne de confiance','Répertorier les documents importants','Expliquer où les trouver'],['Choose a trusted person','List important documents','Explain where to find them']],
['Mon bilan annuel','Annual review','/gratuit/projet','/free/goal',['Revoir mon budget','Revoir mes projets','Fixer la prochaine date de révision'],['Review my budget','Review my goals','Set the next review date']]
] as const;
export default function LakeInfo({en,library,trust}:{en:boolean;library?:boolean;trust?:boolean}){
const [done,setDone]=React.useState<string[]>([]);
const [topic,setTopic]=React.useState(0);
const t=(a:string,b:string)=>en?b:a;
return <div className="offer9" style={{maxWidth:library?960:780}}>
<img className="water9" src={library?'/horizon-2.svg':'/horizon-0.svg'} alt=""/>
<small>MONPLANRETRAITE.CA · QUÉBEC</small>
{trust?<><h1>{t('Utiliser nos outils en confiance','Using our tools with confidence')}</h1>
<p>{t('MonPlanRetraite.ca est un projet éducatif indépendant au Québec. Gérald Doré, son fondateur, est retraité. Il n’est ni conseiller financier ni planificateur financier.','MonPlanRetraite.ca is an independent educational project in Québec. Its founder, Gérald Doré, is retired. He is neither a financial advisor nor a financial planner.')}</p>
<h2>{t('Comment lire un résultat','How to read a result')}</h2>
<p>{t('Un résultat dépend des montants et des hypothèses utilisés. Essayez deux scénarios, notez ce qui change et apportez vos questions à un professionnel. Une simulation ne garantit aucun revenu.','Results depend on inputs and assumptions. Try two scenarios, note the differences and take your questions to a professional. Simulations do not guarantee income.')}</p>
<h2>{t('Ce que vous inscrivez','What you enter')}</h2>
<p>{t('Les cases des six fiches de la Bibliothèque du lac restent en mémoire dans cette page. Les filtres conservent vos coches. Rechargez la page pour les effacer. Cette règle concerne uniquement ces fiches.','The six library checklists keep your selections in page memory. Filters retain your selections. Reload to clear them. This applies only to these worksheets.')}</p>
<p>{t('Utilisez des montants arrondis pour vos essais. Ne saisissez aucun mot de passe, numéro de compte ou numéro d’assurance sociale. Si vous imprimez vos fiches, gardez-les en lieu sûr.','Use rounded amounts for practice. Leave out passwords, account numbers and social insurance numbers. Keep printed worksheets in a safe place.')}</p>
<h2>{t('Accès et prix','Access and prices')}</h2>
<p>{t('Les 12 outils gratuits sont accessibles sans carte de crédit. Les abonnements présentés dans cet aperçu sont désactivés.','The 12 free tools require no credit card. Subscriptions are disabled in this preview.')}</p>
<a className="start9" href={t('/gratuit','/free')}>{t('Explorer les outils gratuits','Explore free tools')}</a>
<p>{t('Une erreur à signaler? Envoyez le titre et le lien de la page, sans données personnelles.','Spotted an error? Send the page title and link without personal data.')}</p>
<a href="mailto:gerald.dore@gmail.com">{t('Signaler une erreur','Report an error')}</a></>:<>
<p className="hidePrint"><a href={t('/confiance','/en/trust')}>{t('Confiance et confidentialité','Trust and privacy')}</a></p>
{library?<><h1>{t('Bibliothèque du lac','Lakeside library')}</h1>
<a className="start9" href={t('/bibliotheque/ateliers','/en/library/workshops')}>{t('Explorer les 50 leçons interactives','Explore 50 interactive lessons')}</a>
<p>{t('Six fiches gratuites. Cochez les étapes terminées puis imprimez votre copie. Les cases se réinitialisent quand vous quittez la page.','Six free worksheets. Check off each step and print your copy. Checkmarks reset when you leave.')}</p>
<div className="hidePrint topics9">{[t('Toutes les fiches','All worksheets'),t('Budget et revenus','Budget and income'),t('Rendez-vous et proches','Meetings and family'),t('Bilan annuel','Annual review')].map((label,i)=><button key={i} aria-pressed={topic===i} onClick={()=>setTopic(i)}>{label}</button>)}</div>
<p aria-live="polite">{t('Progression globale','Overall progress')} · {done.length} / 18</p>
<progress className="hidePrint" max={18} value={done.length}/>
<button className="start9" onClick={()=>window.print()}>{t('Imprimer la sélection','Print selection')}</button>
<div className="shelf9">{guides.map(([fr,eng,url,link,steps,list],i)=>topic && topic!==[1,1,1,2,2,3][i]?null:<article key={url}><small>{t('FICHE','SHEET')} 0{i+1}</small><h3>{t(fr,eng)}</h3>{(en?list:steps).map(s=><label key={s}><input type="checkbox" checked={done.includes(s)} onChange={e=>setDone(e.target.checked?[...done,s]:done.filter(x=>x!==s))}/> {s}</label>)}<a href={t(url,link)}>{t('Ouvrir l’outil gratuit','Open free tool')} →</a></article>)}</div>
<a href={t('/trousse','/kit')}>{t('Découvrir la trousse familiale','Explore the family kit')}</a></>:<>
<h1>{t('Pourquoi j’ai créé MonPlanRetraite.ca','Why I created MonPlanRetraite.ca')}</h1>
<p>{t('Une fois les factures payées, combien me reste-t-il pour les choses que j’aime? C’est le genre de question que je veux aider chacun à explorer, peu importe son épargne.','Once the bills are paid, how much is left for the things I love? I want everyone to be able to explore questions like this, regardless of their savings.')}</p>
<p>{t('Après près de 30 ans en informatique et en formation, je suis retraité au Québec. Je crée des outils simples pour comprendre son budget et préparer ses proches.','After nearly 30 years in IT and training, I am retired in Québec. I create simple tools to understand household budgets and help families prepare.')}</p>
<h3>{t('Mes engagements','My commitments')}</h3>
<p>{t('Douze outils gratuits, sans carte de crédit. Les abonnements visent à financer l’entretien du site et la création de nouvelles ressources.','Twelve free tools without a credit card. Subscriptions are intended to support site maintenance and new resources.')}</p>
<p>{t('Je ne suis ni conseiller financier ni planificateur financier. Les simulations dépendent de vos hypothèses. Utilisez-les pour préparer vos questions à un professionnel qualifié.','I am neither a financial advisor nor a financial planner. Simulations depend on your assumptions. Use them to prepare questions for a qualified professional.')}</p>
<p><strong>Gérald Doré</strong> · {t('Fondateur','Founder')}</p>
<a className="start9" href={t('/bibliotheque','/en/library')}>{t('Ouvrir la Bibliothèque du lac','Open the Lakeside library')}</a></>}
</>}</div>}
