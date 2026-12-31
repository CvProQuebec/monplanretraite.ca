import React from 'react';
import {Link} from 'react-router-dom';
import './Horizon.css';
import './LakePages.css';

export const horizonPaths = ['/commencer','/start-here','/outils','/tools','/trousse','/kit','/tarifs','/en/pricing'];
const labels = ['Par où commencer','Start here','Calculateurs','Calculators','Trousse familiale','Family kit','Tarifs','Pricing'];
const copy = [
 ['Un premier pas','vers la retraite.','Revenus, dépenses, dossier. Avancez à votre rythme, une décision à la fois.'],
 ['One step closer','to retirement.','Income, expenses and your file. Take one step at a time.'],
 ['Quel calcul','vous aiderait?','Choisissez un sujet pour trouver le calculateur qui répond à votre question.'],
 ['Which calculation','would help?','Choose a topic to find the calculator that answers your question.'],
 ['Si quelque chose','vous arrivait demain…','Aidez vos proches à retrouver vos documents importants quand ils en auront besoin.'],
 ['If something happened','tomorrow…','Help your family find important documents when they need them.'],
 ['Choisissez votre','horizon.','Comparez les profils, les simulations et les rapports inclus dans chaque forfait.'],
 ['Choose your','horizon.','Compare the profiles, simulations and reports included in each plan.']
];
export function LakeNav({index}:{index:number}){
 const [open,setOpen]=React.useState(false);
 const en=index%2;
 return <div className="lac lake-nav"><nav className={open?'open':''} aria-label={en?'Main navigation':'Navigation principale'}>
 <Link to={en?'/en':'/'}><img src="/logo-planretraite.png" alt="MonPlanRetraite.ca"/></Link>
 <button className="menu" aria-expanded={open} aria-controls="lake-links" onClick={()=>setOpen(!open)}>Menu ☰</button>
 <div id="lake-links">{[0,2,8,6,4].map(i=>i===8?<Link key={i} to={en?'/en/blog':'/blog'}>{en?'Blog':'Blogue'}</Link>:
 <Link key={i} className={i===4?'pill':''} aria-current={index===i+en?'page':undefined} to={horizonPaths[i+en]}>{labels[i+en]}</Link>)}</div>
 <a href={horizonPaths[index^1]} hrefLang={en?'fr':'en'}><strong>{en?'FR':'EN'}</strong></a>
 </nav></div>
}
export function LakeHero({index}:{index:number}){
 const [title,detail,body]=copy[index],page=Math.floor(index/2),en=index%2;
 React.useEffect(()=>{document.documentElement.lang=en?'en':'fr';if(!location.hash) window.scrollTo(0,0)},[index,en]);
 return <section className="lake-banner" data-page={page}>
 <img alt="" src={page===2?'/hero-couple.png':'/horizon-'+page+'.svg'}/>
 <div><span>{labels[index]}</span><h1>{title} <em>{detail}</em></h1><p>{body}</p>
 {page===2 && <a href="#guide">{en?'I have the kit – where do I start?':'J’ai reçu la trousse – par où commencer?'}</a>}
 {page===1 && <a href="#catalog">{en?'Browse by topic':'Explorer par sujet'} ↓</a>}
 </div></section>
}
