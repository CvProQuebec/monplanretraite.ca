"""Pilote de chaîne éditoriale: audit -> préparation du brouillon -> dossier de validation."""
import argparse
import datetime as dt
import json
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / 'reports/content'
SCRIPTS = ROOT / 'scripts'

def main(a):
    run = (REPORTS / a.run).resolve()
    if not run.is_relative_to(REPORTS.resolve()) or run == REPORTS.resolve():
        raise SystemExit('Dossier de sortie invalide.')
    if not a.slug or Path(a.slug).name != a.slug:
        raise SystemExit('Slug invalide.')
    run.mkdir(parents=True, exist_ok=False)
    manifest = {'run': a.run, 'date': a.date, 'slug': a.slug, 'mode': 'pilot-only', 'stages': {}, 'publication': 'interdite'}
    manifest_path = run / 'manifest.json'

    def record(role, status, **data):
        manifest['stages'][role] = {'status': status, **data}
        manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')

    def step(role, script, argv):
        record(role, 'en cours')
        try:
            cp = subprocess.run([sys.executable, '-B', str(SCRIPTS/script), *argv], cwd=ROOT,
                                capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=180)
            (run/f'{role}.log').write_text(cp.stdout+'\n'+cp.stderr, encoding='utf-8')
            if cp.returncode != 0:
                raise RuntimeError(f'Code de sortie {cp.returncode}')
        except Exception as exc:
            record(role, 'échec', error=str(exc)); raise
        record(role, 'terminé')

    try:
        record('collecteur', 'à valider', reason='Collecte existante non déclenchée; couverture à réconcilier.')
        if a.reuse_audit:
            audit = a.reuse_audit.resolve()
            if not audit.is_relative_to(REPORTS.resolve()): raise ValueError('Audit hors périmètre.')
        else:
            audit_dir=run/'audit'
            step('analyseur', 'editorial-audit.py', ['--date', a.date, '--output', str(audit_dir)])
            audit=audit_dir/'editorial-audit.json'
        data=json.loads(audit.read_text(encoding='utf-8'))
        if data.get('date') != a.date: raise ValueError('Date de référence de l’audit différente.')
        matches=[r for r in data['articles'] if Path(r['path']).stem==a.slug]
        if len(matches)!=1: raise ValueError('Article absent ou ambigu dans le rapport.')
        record('analyseur', 'terminé — tri exploratoire', audit=str(audit), candidates=len(matches[0]['candidates']))
        record('vérificateur', 'à valider', reason='Aucun changement de fond autorisé par les pistes YouTube seules.')
        step('redacteur', 'editorial-draft.py', ['--audit', str(audit), '--slug', a.slug, '--output', str(run/'brouillons')])
        prompt=run/'brouillons'/f'{a.slug}-prompt.md'
        if not prompt.is_file() or prompt.stat().st_size==0: raise RuntimeError('Prompt absent ou vide.')
        record('redacteur', 'prompt préparé', file=str(prompt), reason='Aucune inférence lancée.')
        record('controle-qualite', 'à valider', reason='Le brouillon, les chiffres, les sources et la cohérence bilingue ne sont pas encore validés.')
        record('superviseur', 'à valider', reason='Aucune modification de l’article ni publication.')
        print(f'Pilote terminé: {manifest_path}')
    except Exception as exc:
        record('orchestrateur', 'échec', error=str(exc))
        raise

if __name__ == '__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--date', required=True, type=lambda x:dt.date.fromisoformat(x).isoformat())
    p.add_argument('--slug', required=True)
    p.add_argument('--run', required=True, help='Nom inédit sous reports/content')
    p.add_argument('--reuse-audit', type=Path)
    main(p.parse_args())
