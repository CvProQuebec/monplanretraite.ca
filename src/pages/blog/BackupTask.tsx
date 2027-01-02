import React,{useState} from 'react'
import data from './o11.json'
export function BackupTask({i,en}:{i:number;en:boolean}){
 const n=i-45,t=(a:string,b:string)=>en?b:a
 const [v,set]=useState([0,0,0])
 const people=en?['Relative A','Relative B','Neighbour','Friend']:['Proche A','Proche B','Voisin ou voisine','Ami ou amie']
 const check=en?['Found without help','Needed a hint','Missing']:['Trouvé sans aide','Indice nécessaire','Introuvable']
 const rows=[
 [[t('Premier appel','First call'),...people],[t('En cas d’absence','Backup'),...people],[t('Message convenu','Agreed message'),...(en?['Away tonight','Call me back','I will call tomorrow']:['Absent ce soir','Rappelez-moi','Je rappelle demain'])]],
 [[t('Meuble','Furniture'),...(en?['Filing cabinet','Bookcase','Desk']:['Classeur','Bibliothèque','Bureau'])],[t('Repère','Location'),...(en?['Top','Middle','Bottom']:['En haut','Au milieu','En bas'])],[t('Dossier','Folder'),...(en?['Home','Contacts','Family']:['Maison','Contacts','Famille'])]],
 [[t('Facture','Bill'),...(en?['Electricity','Phone','Insurance','Rent']:['Électricité','Téléphone','Assurance','Loyer'])],[t('Mode prévu','Planned method'),...(en?['Automatic debit','Card','Manual payment','Unknown']:['Prélèvement','Carte','Paiement manuel','Inconnu'])],[t('État','Status'),...(en?['To check','Scheduled','Paid and confirmed']:['À vérifier','Prévu','Paiement confirmé'])]],
 [[t('Tâche','Task'),...(en?['Feed a pet','Collect mail','Water plants','Check a delivery']:['Nourrir un animal','Ramasser le courrier','Arroser les plantes','Vérifier une livraison'])],[t('Relais','Helper'),...people],[t('Confirmer par','Confirm by'),...(en?['Phone','Text','Email']:['Téléphone','Texto','Courriel'])]],
 [[t('Les consignes','Instructions'),...check],[t('Le numéro de relève','Backup number'),...check],[t('La tâche du jour','Today’s task'),...check]]][n]
 const done=v.every(Boolean), duplicate=n===0&&v[0]!==0&&v[0]===v[1]
 const names=rows.map((r,k)=>r[v[k]]),missing=rows.filter((_,k)=>v[k]!==1).map(r=>r[0])
 const result=()=>{
 if(n===0)return names[0]+' → '+names[1]+' · '+names[2]
 if(n===1)return names.join(' → ')
 if(n===2)return v[2]===3?t('Notez la date de confirmation. Ne payez pas une deuxième fois.','Record the confirmation date. Do not pay twice.'):t('Paiement non confirmé. Prévenez la personne responsable pour vérification.','Payment unconfirmed. Ask the person responsible to check.')
 if(n===3)return names[1]+' · '+names[0]+' · '+t('Confirmation attendue par ','Confirm by ')+names[2].toLowerCase()
 return missing.length?t('À revoir : ','Review: ')+missing.join(', '):t('Les trois repères ont été trouvés sans aide.','All three items were found without help.')
 }
 const lines=[t('Premier contact et téléphone|Relève et téléphone','First contact and phone|Backup and phone'),t('Pièce et précision|Dernière mise à jour','Room and detail|Last update'),t('Date limite|Responsable et suivi','Due date|Person and follow-up'),t('Personne et heure prévue|Confirmation reçue à','Helper and expected time|Confirmed at'),t('Correction à faire|Date du prochain essai','Change to make|Next rehearsal date')][n].split('|')
 return <><p>{[t('Choisissez deux personnes différentes qui ont accepté.','Choose two different people who have agreed.'),t('Choisissez trois repères puis faites un essai avec votre proche.','Choose three clues and try them with your helper.'),t('Préparez une fiche par facture. Aucun paiement ne sera fait.','Use one sheet per bill. No payment will be made.'),t('Indiquez qui fera quoi et comment obtenir une confirmation.','Choose a task, a helper and a way to check back.'),t('Après cinq minutes sans votre téléphone, indiquez ce que votre proche a retrouvé.','After five minutes without your phone, record what your helper found.')][n]}</p>
 {rows.map((r,k)=><label key={k}>{r[0]}<select value={v[k]} onChange={e=>set(v.map((x,m)=>k===m?+e.target.value:x))}><option value="0">{t('Choisir','Choose')}</option>{r.slice(1).map((y,m)=><option key={m} value={m+1}>{y}</option>)}</select></label>)}
 <output><strong>{t('Ma fiche familiale','My family sheet')}</strong>
 {duplicate?t(' Choisissez une autre personne pour la relève.',' Choose a different backup.'):!done?t(' Choix restants : ',' Choices left: ')+v.filter(x=>!x).length:<>
 {rows.map((r,k)=><div key={k}>{r[0]} · {names[k]}</div>)}<p><b>{result()}</b></p>
 <p>{data[n][4+Number(en)] as string}</p>{lines.map(x=><p key={x}>{x} ____________________</p>)}</>}</output>
 {done&&!duplicate&&<button onClick={()=>window.print()}>{t('Imprimer ma fiche','Print my sheet')}</button>}
 <button onClick={()=>set([0,0,0])}>{t('Recommencer','Start over')}</button>
 <p><a href={data[n][1] as string} target="_blank" rel="noreferrer">{n===2?'Canada.ca':'Québec.ca'} · {t('Ressource officielle','Official resource in French')}</a></p></>
}
