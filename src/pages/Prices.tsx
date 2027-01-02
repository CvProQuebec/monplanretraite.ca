import React from 'react';
import {TOOLS_CATALOG} from '@/config/tools-catalog';
import {permits} from '@/config/planAccess';
import './Offers.css';

export const annual = [
 ['free',0,'Découverte','Discovery','Faire mon budget et préparer mes proches.','Build a budget and prepare my family.'],
 ['essential',75,'Essentiel','Essential','Organiser mon épargne et prévoir mes dépenses.','Organize my savings and anticipate expenses.'],
 ['professional',149,'Plus','Plus','Explorer mes sources de revenus et mes retraits.','Explore retirement income and withdrawals.'],
 ['expert',299,'Expert','Expert','Comparer des scénarios fiscaux et successoraux.','Compare tax and estate scenarios.']
] as const;

export default function Prices({english:en}:{english:boolean}){
 const t=(fr:string,eng:string)=>en?eng:fr;
 return <div className="offer9">
 <h2>{t('Un forfait à votre rythme','Choose your starting point')}</h2>
 <p>{t('Prix en dollars canadiens par année. Les outils de chaque niveau sont inclus dans le suivant. Aucun achat possible dans cet aperçu.','Annual prices in Canadian dollars. Each tier includes the previous one. Purchases are disabled in this preview.')}</p>
 <div className="shelf9">
 {annual.map(([key,price,fr,english,desc,description],i)=>{
 const added=TOOLS_CATALOG.filter(a=>a.plan===key);
 const count=TOOLS_CATALOG.filter(a=>permits(key,a.plan)).length;
 const label=t(fr,english);
 return <article key={key}><img alt="" src={'/horizon-'+[0,1,3,2][i]+'.svg'}/>
 <h3>{label}</h3><strong>{t(price+' $ / an','$'+price+' / year')}</strong>
 <p>{t(desc,description)}</p>
 <b>{count} {t('outils inclus','tools included')}</b>
 <details><summary>{added.length} {i?t('outils ajoutés','additional tools'):t('outils gratuits','free tools')}</summary>
 <ul>{added.map(a=><li key={a.id}>{t(a.titleFr,a.titleEn)}</li>)}</ul></details>
 {i===0?<a className="start9" href={t('/gratuit','/free')}>{t('Commencer gratuitement','Start for free')}</a>:
 <details><summary>{t('Voir le récapitulatif','Review plan')}</summary><p>{label} · {count} {t('outils pour 12 mois','tools for 12 months')} · {price} CAD</p><p>{t('Aperçu uniquement. Aucun abonnement créé, aucun montant prélevé.','Preview only. No subscription or charge.')}</p></details>}
 </article>})}</div>
 <p>{t('Les outils sont éducatifs. Le forfait Expert donne accès à des simulations, sans consultation professionnelle.','Tools are educational. Expert provides simulations without professional consultations.')}</p>
 <a href={t('/mission','/en/mission')}>{t('Pourquoi ce site existe','Our mission')}</a> · <a href={t('/bibliotheque','/en/library')}>{t('Bibliothèque du lac','Lakeside library')}</a></div>
}
