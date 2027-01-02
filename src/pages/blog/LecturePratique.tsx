import React, { useState } from 'react'
import data from './lecture.json'

type Lecture = (typeof data)[keyof typeof data]
export const lectures: Record<string, Lecture> = data

export default function LecturePratique({item}: {item: Lecture}) {
  const [choice, choose] = useState<number>()
  return <section className="j-guide" style={{fontSize:'1.125rem',lineHeight:1.55}}>
    <details>
      <summary style={{cursor:'pointer',padding:'12px 0',fontWeight:700}}>À vous de jouer · Facultatif</summary>
      <p>{item.q}</p>
      {item.opts.map((opt,i)=><button key={opt} type="button" aria-pressed={choice===i} onClick={()=>choose(i)}
        style={{display:'block',width:'100%',font:'inherit',padding:'12px',margin:'10px 0',textAlign:'left',border:'2px solid currentColor',borderRadius:10,background:choice===i?'#075d57':'white',color:choice===i?'white':'#075d57'}}>{opt}</button>)}
      <div role="status">{choice!==undefined && <p><strong>{choice===item.ok?'Bravo !':'Reprenons ensemble.'}</strong> {item.why}</p>}</div>
    </details>
    <details>
      <summary style={{cursor:'pointer',padding:'12px 0',fontWeight:700}}>Sources et repères</summary>
      <ul>{item.links.map(([label,url])=><li key={url}><a href={url}>{url.includes('youtube.com')?'Vidéo en anglais · ':''}{label}</a></li>)}</ul>
    </details>
  </section>
}
