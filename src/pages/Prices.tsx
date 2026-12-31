import React from 'react';
import { PLAN_CONFIG } from '@/config/plans';

export default function Prices({english:en}:{english:boolean}){
 const names=en?['Free','Professional','Expert']:['Gratuit','Professionnel','Expert'];
 const limit=(n:number)=>n<0?(en?'Unlimited':'Illimité'):n;
 return <div className="lake-prices">
 <h2>{en?'MonPlanRetraite plans':'Les forfaits MonPlanRetraite'}</h2>
 <div className="lake-plans">{(['free','professional','expert'] as const).map((key,i)=>{
 const {price,features:f}=PLAN_CONFIG[key];
 return <article key={key}>
 <img src={'/horizon-'+[0,3,2][i]+'.svg'} alt=""/>
 <h3>{names[i]}</h3>
 <strong>{en?price.replace(/(\d+) \$/,'$$$1').replace('/an','/year'):price}</strong>
 <dl>{[[en?'Profiles':'Profils',f.maxProfiles],['Simulations',f.maxSimulations],[en?'Reports':'Rapports',f.maxReports]].map(([label,n])=>
 <div key={label}><dt>{label}</dt><dd>{limit(Number(n))}</dd></div>)}</dl>
 </article>
 })}</div>
 <a href={en?'/tools':'/outils'}>{en?'Explore the calculators':'Consulter les calculateurs'} →</a>
 <section><h2>{en?'Family kit':'La trousse familiale'}</h2>
 <p>{en?'Individual protection':'Protection individuelle'} <b>{en?'$17':'17 $'}</b></p>
 <p>{en?'Family protection':'Protection familiale'} <b>{en?'$57':'57 $'}</b></p>
 <a href={en?'/kit':'/trousse'}>{en?'Compare the two kits':'Comparer les deux trousses'} →</a></section>
 </div>
}
