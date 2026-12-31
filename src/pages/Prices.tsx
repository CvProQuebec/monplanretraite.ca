import React from 'react';
import { PLAN_CONFIG } from '@/config/plans';

export default function Prices({ english: en }: { english: boolean }) {
  React.useEffect(() => {
    document.documentElement.lang = en ? 'en' : 'fr';
    window.scrollTo(0,0);
  }, [en]);
  const plans = [en ? 'Free' : 'Gratuit', en ? 'Professional' : 'Professionnel', 'Expert'];
  const card = (name: string, value: string) => (
    <div key={name} style={{flex:'1 1 210px', background:'white', padding:24, borderRadius:14, borderTop:'5px solid #25776e'}}>
      <strong>{name}</strong>
      <div style={{fontSize:28,fontWeight:700,marginTop:8}}>{value}</div>
    </div>
  );
  const row: React.CSSProperties = {display:'flex',flexWrap:'wrap',gap:16,margin:'20px 0'};
  const link = {color:'#145779',textDecoration:'underline',fontWeight:600};
  return <section lang={en?'en':'fr'} style={{maxWidth:1000,margin:'auto',padding:'36px 20px',color:'#1a365d',fontSize:19,lineHeight:1.5}}>
    <a style={link} href={en?'/tarifs':'/en/pricing'}>{en?'Français':'English'}</a>
    <h1 style={{fontSize:32,fontWeight:700,marginTop:16}}>{en?'MonPlanRetraite plans':'Les forfaits MonPlanRetraite'}</h1>
    <div style={row}>{(['free','professional','expert'] as const).map((key,i)=>{
      const price = PLAN_CONFIG[key].price;
      return card(plans[i], en ? price.replace(/(\d+) \$/,'$$$1').replace('/an','/year') : price);
    })}</div>
    <a style={link} href={en?'/tools':'/outils'}>{en?'Explore the calculators':'Consulter les calculateurs'}</a>
    <h2 style={{fontSize:26,fontWeight:700,marginTop:36}}>{en?'Family kit':'La trousse familiale'}</h2>
    <div style={row}>{card(en?'Individual protection':'Protection individuelle',en?'$17':'17 $')}{card(en?'Family protection':'Protection familiale',en?'$57':'57 $')}</div>
    <a style={link} href={en?'/kit':'/trousse'}>{en?'Compare the two kits':'Comparer les deux trousses'}</a>
  </section>;
}
