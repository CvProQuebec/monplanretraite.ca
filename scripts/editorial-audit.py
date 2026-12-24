"""Audit local, en lecture seule des articles et transcriptions; aucune publication."""
import argparse
import csv
import datetime as dt
import json
import re
import subprocess
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
POSTS = 'src/pages/blog/posts/'
DEFAULT_TRANSCRIPTS = Path.home() / 'MonPlanRetraiteTranscriptMaster'
TOPICS = {
    'REER/RRSP': r'\b(reer|rrsp)\b', 'CELI/TFSA': r'\b(celi|tfsa)\b',
    'FERR/RRIF': r'\b(ferr|rrif)\b', 'RRQ/RPC/CPP': r'\b(rrq|rpc|cpp|qpp)\b',
    'SV/OAS': r'\b(sv|oas|securite de la vieillesse|old age security)\b',
    'SRG/GIS': r'\b(srg|gis|supplement de revenu garanti|guaranteed income supplement)\b',
    'CELIAPP/FHSA': r'\b(celiapp|fhsa)\b',
    'Fiscalité': r'\b(impot\w*|fiscal\w*|tax\w*|clawback|recuperation)\b',
    'Décaissement': r'\b(decaissement|withdraw\w*|drawdown|meltdown|degel)\b',
    'Succession': r'\b(succession|estate|inheritance|heritage|beneficiaire\w*|beneficiar\w*|deces)\b',
    'Budget': r'\b(budget\w*|spending|depenses|cash flow|cashflow)\b',
    'Âge de retraite': r'\b(age de la retraite|age de retraite|retirement age|retire early|retraite anticipee|age to retire)\b',
    'Couple': r'\b(couple\w*|spouse\w*|conjoint\w*|married|pension splitting|fractionnement)\b',
    'Logement': r'\b(housing|home sale|residence principale|principal residence|hypotheque|mortgage)\b',
    'Placements': r'\b(portefeuille\w*|portfolio\w*|volatilite|volatility|etf|fnb|investissement\w*)\b',
    'Plafonds': r'\b(plafond\w*|contribution limit\w*|contribution room|threshold\w*|seuil\w*)\b',
    'Rente': r'\b(annuit\w*|rente viagere|annuit\w*|life annuity)\b',
    'Inflation': r'\b(inflation|cost of living|cout de la vie)\b',
}
STOP = set('the and for with that this have your from will what when how you are into about can not les des une dans pour avec vous votre cette leur sont plus tout ses aux sur par que qui est pas comment retraite retirement retire canada canadian quebec'.split())

def normalize(s):
    return ''.join(c for c in unicodedata.normalize('NFKD',s.lower()) if not unicodedata.combining(c))

def terms(s):
    return set(re.findall(r'\b[a-z]{3,}\b', normalize(s))) - STOP

def topics(s):
    s = normalize(s)
    return {k for k,p in TOPICS.items() if re.search(p,s)}

def valid_date(s):
    try: return dt.date.fromisoformat(s[:10])
    except (ValueError, TypeError): return None

def meta(s,k):
    m = re.search(r'^'+re.escape(k)+r'\s*:\s*(.+)$',s,re.M)
    return m.group(1).strip().strip("'\"") if m else ''

def post(path, raw):
    chunks = raw.split('---',2)
    header,body = (chunks[1],chunks[2]) if len(chunks)==3 else ('',raw)
    title = meta(header,'title') or Path(path).stem
    return dict(path=path, title=title, date=meta(header,'date'), updated=meta(header,'lastUpdated'),
                status=meta(header,'status'), lang=Path(path).parent.name, body=body,
                tags=topics(title+' '+header), primary=topics(title), words=terms(title))

def git(*args):
    return subprocess.check_output(['git','-C',str(ROOT),*args]).decode('utf-8',errors='replace')

def load_posts(ref):
    local = {p.relative_to(ROOT).as_posix():post(p.relative_to(ROOT).as_posix(),p.read_text(encoding='utf-8-sig')) for p in (ROOT/POSTS).glob('*/*.md')}
    paths = [p for p in git('ls-tree','-r','--name-only',ref,POSTS).splitlines() if p.endswith('.md')]
    published = {p:post(p,git('show',f'{ref}:{p}')) for p in paths}
    return local,published

def load_transcripts(base, today):
    items, invalid, duplicates = {}, [], 0
    for p in sorted((base/'cleaned_transcripts').glob('*.txt')):
        s=p.read_text(encoding='utf-8-sig',errors='replace')
        h=s[:2000]; source=meta(h,'Source'); vid=meta(h,'VideoID')
        date=valid_date(meta(h,'Date')) or valid_date(p.name)
        if not vid:
            match=re.search(r'(?:v=|youtu\.be/)([\w-]{11})',source)
            vid=match.group(1) if match else ''
        if not date or date>today or not vid:
            invalid.append(dict(file=p.name,date=str(date),id=vid)); continue
        title=meta(h,'Title') or p.stem
        item=dict(id=vid,date=date,title=title,source='https://www.youtube.com/watch?v='+vid,
                  channel=meta(h,'Channel'),file=p.name,tags=topics(title),words=terms(title),body_tags=topics(s))
        if vid in items: duplicates+=1; continue
        items[vid]=item
    return list(items.values()),invalid,duplicates

def candidates(article, transcripts, cutoff):
    eligible=[t for t in transcripts if t['date']>cutoff] if cutoff else []
    ranked=[]
    for t in eligible:
        primary=article['primary']; shared=(primary or article['tags']) & t['tags']; lexical=article['words'] & t['words']
        if primary and not shared: continue
        if not shared and not lexical: continue
        score=5*len(shared)+3*len(lexical)+len(article['tags'] & t['body_tags'])
        if score<5: continue
        ranked.append((score,t,shared))
    ranked.sort(key=lambda x:(x[0],x[1]['date']),reverse=True)
    return len(eligible),[dict(id=t['id'],date=t['date'].isoformat(),title=t['title'],channel=t['channel'],url=t['source'],file=t['file'],score=s,topics=sorted(shared)) for s,t,shared in ranked[:5]]

def channel_coverage(base, transcripts, today):
    code=(base/'apify_import.py').read_text(encoding='utf-8-sig')
    block=re.search(r'^CHANNELS\s*=\s*\[(.*?)^\]',code,re.M|re.S).group(1)
    urls=re.findall(r'^\s*"(https://www\.youtube\.com/@[^"\s]+)"',block,re.M)
    with (base/'statut_chaines_youtube.csv').open(encoding='utf-8-sig',newline='') as f:
        names={row[2].lower():row[1] for row in list(csv.reader(f))[1:] if len(row)>=3}
    aliases={'retirement121':['all things retirement','shaun humphries'], 'tmfgca':['mcclelland financial group','tmfg'], 'nextstepwealth':['next step wealth','stefano francescut'], 'adviice_ca':['adviice'], 'scottgeorge-novuspro':['novus pro','novuspro'], 'retirewithmiro':['retire with miro'], 'cpamoneymentor':['cpa money mentor']}
    def compact(s): return re.sub(r'[^a-z0-9]','',normalize(s))
    rows=[]
    for url in urls:
        handle=url.split('@')[-1].lower(); name={'revenuquebec':'Revenu Québec','gouvqc':'Gouvernement du Québec','financesqc':'Ministère des Finances du Québec'}.get(handle,names.get(url.lower(),handle))
        keys={compact(name),compact(handle)}|{compact(x) for x in aliases.get(handle,[])}
        matches=[t for t in transcripts if any(len(k)>=5 and k in compact(t['channel']) for k in keys)]
        rows.append(dict(channel=name,url=url,dated=len(matches),latest_date=max((t['date'].isoformat() for t in matches),default=''),last_35_days=sum((today-t['date']).days<=35 for t in matches)))
    return rows

def audit(args):
    today=dt.date.fromisoformat(args.date)
    local,public=load_posts(args.public_ref)
    transcripts,invalid,dup=load_transcripts(args.transcripts,today)
    rows=[]
    for path, a in sorted(local.items()):
        old=public.get(path); baseline=old or a
        count, matches=candidates(baseline,transcripts,valid_date(baseline['date']))
        recent_count, recent=candidates(a,transcripts,valid_date(a['updated']) or valid_date(a['date']))
        year_mentions=sorted(set(re.findall(r'\b20(?:2[4-9]|3[0-9])\b',a['body'])))
        rows.append(dict(path=path,title=a['title'],language=a['lang'],public=old is not None,
                         published_date=baseline['date'],local_updated=a['updated'],eligible_since_publication=count,
                         candidates=matches,eligible_since_local_update=recent_count,newer_candidates=recent,
                         topics=sorted(a['tags']),year_mentions=year_mentions,
                         review='vérifier sources officielles' if year_mentions or a['tags']&{'Fiscalité','Plafonds','SV/OAS','SRG/GIS','RRQ/RPC/CPP'} else 'revue éditoriale'))
    logs=[]
    for p in sorted((args.transcripts/'import_logs').glob('import-*.json')):
        d=json.loads(p.read_text(encoding='utf-8-sig'))
        if 'videos_step2_filtered_recent' in d:
            expected=d['videos_step2_filtered_recent']; returned=d.get('videos_step2_returned',0)
            logs.append(dict(file=p.name,selected=expected,returned=returned,gap=max(0,expected-returned)))
    channels=channel_coverage(args.transcripts,transcripts,today)
    result=dict(date=args.date,public_ref=git('rev-parse',args.public_ref).strip(),local_count=len(local),public_count=len(public),
                public_only=sorted(set(public)-set(local)),distinct_dated_transcripts=len(transcripts),duplicates=dup,
                invalid_transcripts=invalid,import_gaps=logs,channels=channels,articles=rows)
    out=args.output; out.mkdir(parents=True,exist_ok=True)
    (out/'editorial-audit.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
    lines=['# Audit éditorial — '+args.date,'',f'- {len(local)} fichiers locaux ; {len(public)} dans la référence publique documentée.',f'- {len(transcripts)} transcriptions datées avec identifiant unique ; {dup} doublons ; {len(invalid)} fichiers non qualifiés.',f'- {sum(bool(r["candidates"]) for r in rows)} articles avec pistes de recherche depuis publication.', '', 'Les rapprochements sont heuristiques : ce ne sont ni des corrections factuelles ni des preuves de nouveauté. Vérifier les passages et les sources officielles avant toute rédaction. La référence publique est la dernière connue, non un contrôle du déploiement en direct.', '', '## Couverture locale des chaînes configurées','', 'Rapprochement des noms de chaînes et alias : une absence peut être un échec de rapprochement ou une chaîne inactive, pas nécessairement une collecte manquée.', '', '| Chaîne | Transcriptions datées | Plus récente | 35 derniers jours |','|---|---:|---|---:|']
    lines += [f'| [{c["channel"]}]({c["url"]}) | {c["dated"]} | {c["latest_date"] or "non trouvée"} | {c["last_35_days"]} |' for c in channels]
    lines += ['', '## Inventaire des articles','']
    for r in rows:
        lines.extend([f'### {r["title"]} ({r["language"]})',f'- Source : `{r["path"]}` — {"référence publique" if r["public"] else "local seulement dans cette comparaison"}.',f'- Date originale : {r["published_date"]} ; dernière mise à jour locale : {r["local_updated"]}.',f'- {r["eligible_since_publication"]} transcriptions postérieures à la publication ; {r["eligible_since_local_update"]} postérieures à la mise à jour locale.',f'- Contrôle : {r["review"]}.'])
        for c in r['candidates']:
            lines.append(f'  - [{c["title"]}]({c["url"]}) ({c["date"]}) — {", ".join(c["topics"]) or "mots-clés communs"}; vérifier l’apport réel.')
        if not r['candidates']: lines.append('  - Aucune piste détectée par cette méthode ; une revue manuelle reste possible.')
        lines.append('')
    (out/'editorial-audit.md').write_text('\n'.join(lines),encoding='utf-8')
    print(json.dumps({k:v for k,v in result.items() if k not in {'articles','invalid_transcripts','import_gaps','channels'}},ensure_ascii=False))
    print('Articles avec pistes:',sum(bool(r['candidates']) for r in rows),'| dates/ID non qualifiés:',len(invalid),'| écart dernier import:',logs[-1] if logs else None)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--transcripts',type=Path,default=DEFAULT_TRANSCRIPTS)
    parser.add_argument('--public-ref',default='66f3d01')
    parser.add_argument('--date',required=True)
    parser.add_argument('--output',type=Path,required=True)
    audit(parser.parse_args())
