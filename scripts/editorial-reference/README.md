# Bot éditorial MonPlanRetraite — pilote local

L’objectif est de préparer des révisions documentées, pas de publier automatiquement.

## Référence Humanizer

`humanizer-SKILL.md` provient du dépôt [blader/humanizer](https://github.com/blader/humanizer), version 4.0.0, commit `a32f24407364c74c812b43c15926d638bee1e072`, sous licence MIT (voir `humanizer-LICENSE`). SHA-256: `3013910ef5433dab12f0d2b86d9cf9e3421a253ef986518a68ef07aa29629bdc`. Aucune mise à jour automatique de la référence. Le bot charge la copie vérifiée et l’applique au brouillon, sans modifier l’article.

## Exécution pilote (PowerShell depuis la racine du dépôt)

```powershell
python -B scripts/editorial-audit.py --date 2026-12-09 --output reports/content/pilot-audit
python -B scripts/editorial-draft.py --audit reports/content/pilot-audit/editorial-audit.json --slug budget-retraite-ce-qui-change-vraiment --output reports/content/pilot-audit/draft
```

La seconde commande construit le prompt, sans LLM. Pour un essai réellement génératif, utiliser un nouveau répertoire de sortie et ajouter `--generate`; le modèle local par défaut est `qwen3.5:9b`, avec une fenêtre de contexte plafonnée à 32 768. Cette exécution et sa performance restent à qualifier après réception de la mémoire. Ne fournir `--verified-notes` qu’avec des notes de vérification officielle qui décrivent les changements factuels autorisés, les sources, la juridiction et la période concernées. Les textes et notes ne sont jamais envoyés à un service externe par le script.

## Architecture cible pour le lundi à 8 h

1. Collecte existante : inventaire par ID, chaîne et date; réconciliation des résultats incomplets, reprises ciblées et alertes. Ne pas doubler la collecte Apify.
2. Analyse article par article : comparer le contenu complet et extraire les nouveautés vérifiables depuis la publication **et** depuis la dernière révision. Le pilote fournit seulement un repérage lexical et thématique à examiner, non une analyse sémantique complète. La date de la vidéo n’est pas la date de réception locale.
3. Vérification officielle : toute donnée réglementaire, fiscale ou financière doit être validée dans la source officielle pertinente (ARC, Revenu Québec, Retraite Québec, Service Canada ou autre autorité). Préserver les conditions et dates d’application.
4. Rédaction simple : public adulte, niveau sixième année visé, phrases courtes, jargon explicité, exemples validés. Humanizer intervient après la révision, pour rendre la formulation naturelle tout en conservant le sens.
5. Contrôles avant approbation : comparaison des nombres, dates, sources et exceptions, vérification de lisibilité française et anglaise séparément, cohérence bilingue, liens et métadonnées. La lisibilité de sixième année ne peut pas être garantie par Humanizer seul; établir une grille et un test adapté au français et à l’anglais.
6. Livrable : brouillon, diff, sources et questions non résolues. Approbation explicite de chaque révision; jamais d’écriture automatique dans `src/pages/blog/posts` ni de publication. Limite existante de 1–2 publications approuvées par semaine.

## Conditions de mise en service

- Corriger les chemins obsolètes du pipeline de collecte existant; il réside hors du dépôt Web dans `C:\Users\riven\MonPlanRetraiteTranscriptMaster`. Ne pas modifier l’ancienne tâche planifiée avant qualification.
- Réconcilier les vidéos non retournées et enrichir les métadonnées historiques. Auditer les chaînes sans preuve récente, particulièrement les sources officielles.
- Vérifier la dernière référence publique réellement déployée; `66f3d01` est la dernière connue au moment du pilote.
- Valider un couple FR/EN sur un article pilote, le rapport de sources, le diff et la lisibilité avant un traitement plus large.

Le pilote n’effectue ni collecte supplémentaire, ni suppression de transcription, ni changement des articles, ni publication, ni modification de tâche planifiée.
