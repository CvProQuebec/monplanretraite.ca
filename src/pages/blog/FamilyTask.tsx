import React,{useState} from 'react'
import data from './o10.json'
export function FamilyTask({i,en}:{i:number;en:boolean}){
 const n=i-40,t=(a:string,b:string)=>en?b:a
 const [v,set]=useState<number[]>([])
 const people=en?['Me','Relative A','Relative B','To confirm']:['Moi','Proche A','Proche B','À confirmer']
 const rides=en?['Relative','Neighbour','Transport service','To confirm']:['Proche','Voisin','Service de transport','À confirmer']
 const times=en?['Monday morning','Wednesday afternoon','Saturday morning']:['Lundi matin','Mercredi après-midi','Samedi matin']
 const rows:string[][][]=[
 [[t('Je garde','I keep'),...(en?['Choosing food','Planning meals','Making the list']:['Le choix des aliments','Le choix des repas','La préparation de la liste'])],[t('Aide souhaitée','Help needed'),...(en?['carry the bags','drive me home','put groceries away']:['porter les sacs','me reconduire','ranger les achats'])],[t('Quand?','When?'),...times]],
 [[t('Pendant la rencontre','During the meeting'),...(en?['Take notes','Listen','Remind me of my questions']:['Prendre des notes','Écouter','Me rappeler mes questions'])],[t('À la fin','At the end'),...(en?['Review the next step','Check the next date','Read the notes together']:['Revoir la suite','Vérifier la prochaine date','Relire les notes ensemble'])]],
 [[t('Lundi · courses','Monday · shopping'),...people],[t('Jeudi · transport','Thursday · ride'),...people],[t('Dimanche · appel','Sunday · call'),...people]],
 [[t('Aller','Ride there'),...rides],[t('Retour','Ride back'),...rides],[t('Autre possibilité','Backup'),...rides]],
 [[t('Moment souhaité','Preferred time'),...times],[t('Durée','Duration'),'1 h','2 h','3 h'],[t('À contacter','Who to ask'),...(en?['A relative','A friend','A support service']:['Un proche','Une amie ou un ami','Un service de soutien'])]]]
 const list=rows[n],values=list.map((r,k)=>r[v[k]||0]),ready=list.every((_,k)=>v[k]>0)
 const sentence=()=>{
 switch(n){
 case 0:return t('Je souhaite garder ','I want to keep ')+values[0].toLowerCase()+'. '+t('Pourrais-tu m’aider à ','Could you help me ')+values[1]+' '+values[2].toLowerCase()+'?'
 case 1:return t('Je veux parler moi-même. Voici comment tu peux m’aider.','I want to speak for myself. Here is how you can help.')
 case 2:return t('À confirmer avec chacun avant de compter sur son aide.','Check with each person before relying on their help.')
 case 3:return t('Qui confirme chaque trajet? Notez les heures et les points de rencontre.','Who is confirming each ride? Write the times and meeting places.')
 default:return t('Pourriez-vous prendre le relais pendant ','Could you cover for me for ')+values[1]+' '+values[0].toLowerCase()+'?'
 }}
 return <><p>{t('Faites vos choix. Vous pourrez ajouter les noms à la main. Aucun message ne sera envoyé.','Make your choices. Add names by hand if you wish. No message will be sent.')}</p>
 {list.map((r,k)=><label key={k}>{r[0]}<select value={v[k]||0} onChange={e=>{const a=v.slice();a[k]=+e.target.value;set(a)}}><option value="0">{t('Choisir','Choose')}</option>{r.slice(1).map((x,m)=><option key={m} value={m+1}>{x}</option>)}</select></label>)}
 <output><strong>{t('Ma fiche à compléter','My planning sheet')}</strong>
 {list.map((r,k)=><p key={k}>{r[0]} · {v[k]?values[k]:'—'}{n===2||n===3?' ___________':''}</p>)}
 {ready?<><b>{sentence()}</b><p>{data[n][4+Number(en)] as string}</p><p>{t('Notes','Notes')} _________________________</p></>:t('Choix restants : ','Choices left: ')+list.filter((_,k)=>!v[k]).length}</output>
 {ready&&<button onClick={()=>window.print()}>{t('Imprimer ma fiche','Print my sheet')}</button>}
 <button onClick={()=>set([])}>{t('Recommencer','Start over')}</button>
 <p><a href={data[n][1] as string} target="_blank" rel="noreferrer">{t('Proche aidance · Québec.ca','Caregiving · Québec.ca (French)')}</a></p></>
}
