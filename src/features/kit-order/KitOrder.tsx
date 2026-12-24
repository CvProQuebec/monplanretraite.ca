import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Gift, User, Users, FileText } from 'lucide-react';
import { blank, start, review, isBuyer, nameOf, validEmail } from './order';
import type { Kind, Person, Language } from './order';
import './order.css';

const kinds: Kind[] = ['Personnel', 'Proche', 'Couple'];
const icons = [User, Gift, Users];

export default function KitOrder({ initial = 'FR' }: { initial?: Language }) {
  const [lang, setLang] = useState(initial);
  const [d, set] = useState(() => start(initial));
  const [step, setStep] = useState(0);
  const [ok, confirm] = useState(false);
  const [twins, distinct] = useState(false);
  const [bad, flag] = useState<string[]>([]);
  const title = useRef<HTMLHeadingElement>(null);
  const en = lang === 'EN';
  const t = (fr: string, eng: string) => en ? eng : fr;
  const couple = d.kind === 'Couple';
  const order = review(d);
  const sameNames = couple && nameOf(order.holders[0]).toLowerCase() === nameOf(order.holders[1]).toLowerCase();
  const labels = [t('Pour moi', 'For myself'), t('Pour un proche', 'For someone else'), t('Pour un couple', 'For a couple')];
  const descriptions = [
    t('Une trousse à mon nom.', 'One kit in my name.'),
    t('Une trousse pour un parent ou une autre personne de mon choix.', 'One kit for a parent or another loved one.'),
    t('Deux trousses distinctes, chacune dans la langue choisie.', 'Two separate kits, each in the language you choose.')
  ];
  const steps = [t('Choix', 'Selection'), t('Acheteur', 'Buyer'), t('Titulaires', 'Holders'), t('Vérification', 'Review')];
  const headings = [t('À qui est destinée la trousse ?', 'Who is the kit for?'), t('Vos coordonnées', 'Your information'),
    t('Personnalisez les documents', 'Personalize the documents'), t('Vérifiez votre commande', 'Review your order'),
    t('Simulation terminée', 'Preview complete')];
  const holder = (i: number) => t('Titulaire', 'Holder') + (couple ? ' ' + (i + 1) : '');
  const language = (l: Language) => l === 'FR' ? 'Français' : 'English';
  function go(n: number) {
    flag([]); confirm(false); distinct(false); setStep(n);
  }
  React.useLayoutEffect(() => { title.current?.focus(); }, [step]);
  function change(i: number, patch: Partial<Person>) {
    const next = { ...d, holders: [...d.holders] as [Person, Person] };
    if (i === -1) next.buyer = { ...d.buyer, ...patch };
    else next.holders[i] = { ...d.holders[i], ...patch };
    set(next);
  }
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 4) { set(start(lang)); go(0); return; }
    const invalid = Array.from(event.currentTarget.querySelectorAll<HTMLInputElement>('input')).filter(x =>
      x.type === 'checkbox' ? x.required && !x.checked : x.type === 'email' ? !validEmail(x.value) : x.type === 'text' && !x.value.trim());
    if (invalid.length) {
      flag(invalid.map(x => x.id)); invalid[0].focus(); return;
    }
    if (step === 3) set(start(lang));
    go(step + 1);
  }
  function fields(i: number) {
    const buyer = i === -1;
    const p = buyer ? d.buyer : d.holders[i];
    const same = !buyer && isBuyer(d, i);
    function input(key: 'first'|'last'|'email', label: string) {
      const id = 'kit-' + i + key;
      const error = bad.includes(id);
      return <div><label htmlFor={id}>{label}</label>
        <input id={id} type={key === 'email' ? 'email' : 'text'} maxLength={key === 'email' ? 254 : 80}
          value={p[key]} required aria-invalid={error} aria-describedby={error ? id+'-error' : undefined}
          onChange={e => {change(i, { [key]: e.target.value }); flag(bad.filter(k => k !== id));}} />
        {error && <div className="ko-error" id={id+'-error'}>{key === 'email' ? t('Vérifiez le courriel.', 'Check the email address.') : t('Ce champ est obligatoire.', 'This field is required.')}</div>}
      </div>;
    }
    return <fieldset key={i}><legend>{buyer ? steps[1] : holder(i)}</legend>
      {same ? <p>{nameOf(order.buyer)} · {order.buyer.email}</p> : <>
        <div className="ko-grid">{input('first', t('Prénom','First name'))}{input('last',t('Nom de famille','Last name'))}</div>
        {(buyer || d.direct) && input('email',t('Courriel','Email address'))}
      </>}
      <label>{buyer ? t('Langue de communication','Communication language') : t('Langue des PDF','PDF language')}
        <select value={p.language} onChange={e => change(i,{language:e.target.value as Language})}>
          <option value="FR">Français</option><option value="EN">English</option>
        </select>
      </label>
    </fieldset>;
  }
  return <div className="kit-order" lang={en?'en-CA':'fr-CA'}>
    <div className="ko-head"><img src="/logo-planretraite.png" alt="MonPlanRetraite.ca" />
      <button type="button" lang={en?'fr':'en'} onClick={() => setLang(en?'FR':'EN')}>{en?'Français':'English'}</button></div>
    <div className="ko-note">{t('Simulation privée · Utilisez des renseignements fictifs.','Private preview · Use fictitious information.')}</div>
    {step < 4 && <ol>{steps.map((s,i)=><li key={i} aria-current={step===i?'step':undefined}><b>{i<step?<Check size={18} aria-hidden />:i+1}</b>{s}</li>)}</ol>}
    <div className="ko-body">
    <form noValidate autoComplete="off" onSubmit={submit}>
      <h1 tabIndex={-1} ref={title}>{headings[step]}</h1>
      {step===0 && kinds.map((k,i)=>{
        const Icon=icons[i];
        return <label className="ko-choice" key={k}>
          <Icon aria-hidden size={28}/><span>{labels[i]}<small>{descriptions[i]}</small></span>
          <input type="radio" name="kind" value={k} checked={d.kind===k} onChange={()=>set({...start(lang),buyer:d.buyer,kind:k})}/>
        </label>;
      })}
      {step===1 && <>{fields(-1)}
        {couple && <label className="ko-check"><input type="checkbox" checked={d.included} onChange={e=>set({...d,included:e.target.checked,holders:[blank(d.holders[0].language),d.holders[1]]})}/>
          {t('Je suis le premier titulaire.','I am the first holder.')}</label>}</>}
      {step===2 && <>
        {d.kind!=='Personnel' && <fieldset><legend>{t('Qui recevra les fichiers ?','Who will receive the files?')}</legend>
          {[false,true].map(direct=><label key={String(direct)} className="ko-check">
            <input type="radio" name="delivery" checked={d.direct===direct} onChange={()=>{
              flag([]);set({...d,direct,holders:[{...d.holders[0],email:''},{...d.holders[1],email:''}]});
            }}/>
            {direct ? (couple?t('Chaque titulaire séparément','Each holder separately'):t('Mon proche','My recipient')):t('Moi, à mon adresse courriel','Me, at my email address')}
          </label>)}</fieldset>}
        <p>{t('Le nom de chaque titulaire apparaîtra sur la première page des formulaires A, B et C.','Each holder’s name will appear on the first page of Forms A, B and C.')}</p>
        {fields(0)}{couple && fields(1)}
      </>}
      {step===3 && <>
        <fieldset><legend>{steps[1]}</legend>{nameOf(order.buyer)} · {language(order.buyer.language)}<br/>{order.buyer.email}</fieldset>
        {order.holders.map((p,i)=><fieldset key={i}><legend>{holder(i)} · {language(p.language)}</legend>
          <strong>{nameOf(p)}</strong><br/>{t('Livraison à ','Send to ')}{p.email}</fieldset>)}
        {sameNames && <label className="ko-check"><input id="distinct" type="checkbox" required checked={twins} onChange={e=>{distinct(e.target.checked);flag([])}}/>
          {t('Ces deux personnes distinctes portent le même nom.','These are two different people with the same name.')}</label>}
        <label className="ko-check"><input id="verified" type="checkbox" required checked={ok} onChange={e=>{confirm(e.target.checked);flag([])}}/>
          {t('J’ai vérifié les noms, les langues et les adresses de livraison.','I have checked the names, languages and delivery addresses.')}</label>
        {bad.length>0 && <p role="alert" className="ko-error">{t('Veuillez cocher chaque confirmation.','Please check each confirmation.')}</p>}
      </>}
      {step===4 && <p>{t('Aucune commande enregistrée. Aucun paiement ni envoi.','No order was saved. No payment or delivery was made.')}</p>}
      <div className="ko-actions">{step>0 && step<4 && <button type="button" onClick={()=>go(step-1)}><ArrowLeft size={19} aria-hidden/>{t('Retour','Back')}</button>}
        <button className="ko-next" type="submit">{step===4?t('Recommencer','Start over'):step===3?t('Terminer la simulation','Finish preview'):t('Continuer','Continue')}<ArrowRight size={19} aria-hidden/></button>
      </div>
    </form>
    {step<4 && <aside aria-live="polite"><FileText size={33} aria-hidden/><h2>{t('Trousse complète','Complete kit')}</h2>
      <p>{labels[kinds.indexOf(d.kind)]}</p>
      <strong>{couple?t('2 trousses · 10 PDF','2 kits · 10 PDFs'):t('1 trousse · 5 PDF','1 kit · 5 PDFs')}</strong>
      <hr/><strong>{couple?t('Tarif du couple à confirmer','Couple price pending'):t('Prix indicatif de 57 $','Listed price of $57')}</strong>
      <p>{t('Chaque trousse comprend les formulaires A, B et C, les instructions et le guide sur l’héritage numérique.','Each kit includes Forms A, B and C, instructions and the digital legacy guide.')}</p>
      <hr/>{t('La préparation des documents personnalisés nécessite une vérification de la commande.','Personalized documents are prepared after the order is reviewed.')}</aside>}
    </div>
  </div>;
}

