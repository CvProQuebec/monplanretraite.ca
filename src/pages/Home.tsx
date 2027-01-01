import SchoolBanner from '@/components/SchoolBanner';
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, FolderOpen, TrendingUp, Wallet } from 'lucide-react';
import Meta from '@/components/ui/Meta';
import './Horizon.css';

function MonthlyBudget({en}: {en:boolean}) {
  const [income, setIncome] = useState(4200);
  const [expenses, setExpenses] = useState(3450);
  const format = new Intl.NumberFormat(en ? 'en-CA' : 'fr-CA', {style:'currency',currency:'CAD',maximumFractionDigits:0});
  const balance = income - expenses;
  const fields = [
    {id:'income', label:en?'Net income':'Revenus nets', amount:income, set:setIncome},
    {id:'expenses', label:en?'Expenses':'Dépenses', amount:expenses, set:setExpenses}
  ];
  return <section id="budget" className="calc" tabIndex={-1} aria-labelledby="budget-title">
    <h3 id="budget-title">{en?'My monthly budget':'Mon budget mensuel'}</h3>
    {fields.map(({id,label,amount,set})=><React.Fragment key={id}>
      <div className="bar"><label htmlFor={id}>{label}</label><b>{format.format(amount)}</b></div>
      <input id={id} type="range" min={0} max={10000} step={50} value={amount}
        aria-valuetext={format.format(amount)} onChange={event=>set(event.target.valueAsNumber)} />
    </React.Fragment>)}
    <div aria-live="polite" className={balance<0?'result negative':'result'}>
      {balance<0 ? (en?'Monthly shortfall':'Déficit mensuel') : (en?'Monthly balance':'Solde mensuel')}
      <b>{format.format(balance)}</b>
    </div>
    <small>{en?'Illustrative amounts in Canadian dollars. Balance equals net income minus expenses.':'Exemple fictif en dollars canadiens. Le solde correspond aux revenus nets moins les dépenses.'}</small>
  </section>;
}

export default function Home() {
  const {pathname} = useLocation();
  const en = ['/en','/home'].includes(pathname.toLowerCase().replace(/\/+$/,''));
  const [open,setOpen] = useState(false);
  const t = (fr:string,english:string)=>en?english:fr;
  const start = <Link to={t('/commencer','/start-here')}>{t('Par où commencer','Start here')}</Link>;
  const cards = [
    {Icon:TrendingUp,url:t('/mes-revenus','/my-income'),title:t('Mes revenus','My income'),text:t('Retraite, rentes et épargne','Pensions and savings')},
    {Icon:Wallet,url:t('/depenses','/expenses'),title:t('Mes dépenses','My expenses'),text:t('Du logement aux loisirs','From housing to leisure')},
    {Icon:FolderOpen,url:t('/mon-dossier','/my-dossier'),title:t('Mon dossier','My file'),text:t('Préparer ma rencontre','Prepare for my meeting')}
  ];
  return <div className="lac a move" lang={t('fr-CA','en-CA')}>
    <Meta title={t('Planification de retraite au Québec | Outils et guides | MonPlanRetraite.ca','Retirement planning tools and guidance | MonPlanRetraite.ca')}
      description={t('Comparez vos revenus et dépenses à la retraite et explorez les calculateurs et les guides pour préparer votre dossier.','Compare your retirement income and expenses and explore calculators and guides to prepare your file.')} lang={t('fr','en') as 'fr'|'en'} />
    <nav className={open?'open':''} aria-label={t('Navigation principale','Main navigation')}>
      <Link to={t('/','/en')}><img alt="MonPlanRetraite.ca" src="/logo-planretraite.png" /></Link>
      <button className="menu" aria-expanded={open} aria-controls="home-links" onClick={()=>setOpen(!open)}>Menu ☰</button>
      <div id="home-links">{start}
        <Link to={t('/outils','/tools')}>{t('Calculateurs','Calculators')}</Link>
        <Link to={t('/blog','/en/blog')}>{t('Blogue','Blog')}</Link>
        <Link to={t('/tarifs','/en/pricing')}>{t('Tarifs','Pricing')}</Link>
        <Link data-kit-entry className="pill" to={t('/trousse','/kit')}>{t('Trousse familiale','Family kit')}</Link>
      </div>
      <a href={t('/en','/')} hrefLang={t('en','fr')} aria-label={t('English','Français')}><strong>{t('EN','FR')}</strong></a>
    </nav>
    <section className="hero">
      <img src="/hero-couple.png" alt="" />
      <div className="intro"><div className="label">{t('Planifier sa retraite au Québec','Retirement planning in Québec')}</div>
        <h1>{en?<>How much will you have left <i>each month</i> in retirement?</>:<>À la retraite, <br/>combien vous <span style={{whiteSpace:'nowrap'}}>restera-t-il</span> <i style={{whiteSpace:'nowrap'}}>chaque mois?</i></>}</h1>
        <p>{t('Comparez vos revenus et vos dépenses pour voir ce que vous pourrez consacrer à vos projets.','Compare income and expenses to see what you can set aside for your plans.')}</p>
        <div className="actions"><a className="go" href="#budget">{t('Essayer le simulateur','Try the simulator')}<ArrowRight aria-hidden/></a>{start}</div>
      </div>
    </section>
    <div className="paths">{cards.map(({Icon,url,title,text})=><Link className="path" key={url} to={url}>
      <span className="icon"><Icon aria-hidden/></span><span><strong>{title}</strong>{text}</span><ArrowRight aria-hidden/>
    </Link>)}</div>
    <SchoolBanner en={en} />
    <div className="area"><div><div className="label">{t('Vos projets','Your plans')}</div>
      <h2>{t('Quelle place reste‑t‑il pour vos envies?','What’s left for the things you love?')}</h2>
      <p>{t('Un voyage, un nouveau loisir ou une visite aux petits‑enfants? Commencez par le montant disponible chaque mois.','A trip, a new hobby or a visit with the grandchildren? Start with what’s available each month.')}</p>
      <Link className="pill" to={t('/outils','/tools')}>{t('Voir les calculateurs','See the calculators')}<ArrowRight aria-hidden/></Link></div>
      <MonthlyBudget en={en}/>
    </div>
    <section className="kit"><div><div className="label">{t('Trousse familiale','Family kit')}</div>
      <h2>{en?'If something happened to you tomorrow…':<>Si quelque chose<br/>vous arrivait demain…</>}</h2>
      <p>{t('Vos proches sauraient-ils où trouver les renseignements essentiels?','Would your family know where to find essential information?')}</p></div>
      <Link className="go" to={t('/trousse','/kit')}>{t('Découvrir la trousse','Explore the kit')}<ArrowRight aria-hidden/></Link>
    </section>
    <div className="extras">
      <Link to={t('/ma-retraite','/my-retirement')}>{t('Mes investissements','My investments')}</Link>
      <Link to={t('/outils#revenus','/tools#revenus')}>{t('Revenus de retraite','Retirement income')}</Link>
      <Link to={t('/outils#impots','/tools#impots')}>{t('Impôts','Taxes')}</Link>
    </div>
  </div>;
}
