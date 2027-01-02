import React,{useState} from 'react'
import data from './o9.json'

export function SafetyIntro({i,en}:{i:number;en:boolean}){
 const n=i-35
 return <div className="o9intro"><b>{en?'Protecting my money and independence':'Protéger mon argent et mon autonomie'}</b>
 {n>=3&&<p>{data[n][4+Number(en)] as string}</p>}</div>
}
export function SafetyTask({i,en}:{i:number;en:boolean}){
 const n=i-35,j=Number(en),row=data[n]
 const [pick,set]=useState(-1)
 const [prompt,a,b,why,good]=(row[6+j] as string).split('|')
 const correct=pick===[1,0,1,0,1][n]
 const t=(fr:string,eng:string)=>en?eng:fr
 const line=(row[2+j] as string).split('|')[5].split('~')[1]
 return <>
 <p>{prompt}</p>
 {[a,b].map((x,k)=><button key={k} className="o9choice" aria-pressed={pick===k} onClick={()=>set(k)}>{x}</button>)}
 <div role="status">{pick>=0&&<p className="o9feedback"><strong>{correct?t('Bon réflexe. ','Good choice. '):t('Prenez un instant. ','Take a moment. ')}</strong>{correct?good:why} {!correct&&t('Essayez l’autre réponse.','Try the other answer.')}</p>}</div>
 <output><strong>{t('Ma fiche réflexe','My quick reference')}</strong>
 <p>{row[4+j] as string}</p>
 <b>{t('Une phrase à dire','Words I can use')}</b>
 <p>{n===0?line:n===1?line:n===2?t('Je vais vérifier sur le site officiel.','I’ll check on the official site.'):n===3?a:good}</p>
 {n<2&&<p>{t('Numéro de confiance à ajouter à la main','Trusted number to add by hand')} ____________</p>}
 </output>
 {n===3&&<p>{t('Imprimez seulement si vous pouvez garder la fiche en lieu sûr.','Print only if you can keep the sheet somewhere safe.')}</p>}
 <button onClick={()=>window.print()}>{t('Imprimer ma fiche','Print my sheet')}</button>
 <button onClick={()=>set(-1)}>{t('Recommencer','Start over')}</button>
 <p><a href={row[1] as string} target="_blank" rel="noreferrer">{t('Source officielle','Official source in French')} · {n===0?'ACFC':n===1||n===4?t('Centre antifraude du Canada','Canadian Anti-Fraud Centre'):'Québec.ca'}</a></p>
 </>
}
