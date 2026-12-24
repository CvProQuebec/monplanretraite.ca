# Rapport de couverture des transcriptions YouTube

Date du rapport : 2026-08-02
Periode verifiee : du 2026-04-01 au 2026-08-02
Source locale analysee : `C:\Users\riven\MonPlanRetraiteTranscriptMaster`

## Synthese

- 34 chaines suivies dans `statut_chaines_youtube.csv`
- 19 chaines avec couverture recente visible dans les transcriptions locales
- 2 chaines avec couverture partielle visible
- 4 chaines avec ancien contenu seulement
- 5 chaines confirmees dans le registre, mais sans preuve locale recente depuis le 2026-04-01
- 2 chaines marquees inactives
- 2 chaines sans videos longues detectees

## Limites de cette verification

Ce rapport verifie l'etat local du pipeline et des fichiers de transcriptions. Il ne prouve pas, a lui seul, que toutes les videos publiees sur YouTube depuis le 2026-04-01 ont ete capturees pour chaque chaine.

Signaux de backlog a surveiller :

- 46 entrees dans `failed_transcripts.json`
- 378 IDs dans `missing_video_ids.txt`
- dernier import reussi visible : 2026-07-27

## Chaines avec couverture recente visible

Ces chaines ont au moins une transcription locale datee depuis le 2026-07-01.

| Chaine | Nb transcriptions depuis 2026-04-01 | Derniere transcription locale |
|---|---:|---|
| Aaron Wealth Management | 2 | 2026-07-06 |
| Adviice.ca | 18 | 2026-07-24 |
| Beaches Financial Group | 6 | 2026-07-24 |
| Becker Orr Wealth Management | 9 | 2026-07-25 |
| CPA Money Mentor | 10 | 2026-07-26 |
| Danny Pero - WealthPoint | 9 | 2026-07-24 |
| Eli the Money Guy | 4 | 2026-07-23 |
| Ivan Dorie - Solid State Wealth | 3 | 2026-07-03 |
| Jessica Moorhouse | 3 | 2026-07-15 |
| Living in Canada | 2 | 2026-07-21 |
| Next Step Wealth | 6 | 2026-07-24 |
| Pathway Wealth - Chad Wiebe | 5 | 2026-07-25 |
| Real Estate Tax Tips | 3 | 2026-07-20 |
| Retire with Miro | 5 | 2026-07-18 |
| Retirement 121 | 6 | 2026-07-22 |
| Retirement Planning Simplified | 8 | 2026-07-22 |
| The Crazy Canuck Investor | 4 | 2026-07-19 |
| The Wealthy Barber - Dave Chilton | 8 | 2026-07-21 |
| TMFG | 5 | 2026-07-16 |

## Chaines avec couverture partielle visible

Ces chaines ont des transcriptions locales depuis le 2026-04-01, mais la derniere preuve locale est plus ancienne. Elles meritent une revalidation rapide.

| Chaine | Nb transcriptions depuis 2026-04-01 | Derniere transcription locale | Note |
|---|---:|---|---|
| Parallel Wealth | 10 | 2026-05-28 | Rattrapage majeur note dans le registre, mais pas de preuve locale plus recente dans cet audit |
| Thomas Moncomble - Patrimoine | 2 | 2026-05-26 | Chaine FR a cadence plus faible |

## Chaines avec ancien contenu seulement

Ces chaines ont du contenu local historique, mais aucune preuve locale datee depuis le 2026-04-01.

| Chaine | Derniere transcription locale | Risque |
|---|---|---|
| Darcy Bell Financial | 2025-12-16 | Elevé si la chaine est encore active |
| Joe Macek - iA Private Wealth | 2026-03-13 | Elevé |
| Stone City Wealth | 2026-02-26 | Elevé |
| Twain Ryan Lee | 2025-07-25 | Elevé |

## Chaines confirmees mais sans preuve locale recente

Ces chaines sont marquees `CONFIRME` dans le registre, mais je n'ai trouve aucune transcription locale datee depuis le 2026-04-01.

| Chaine | Date du test registre | Note du registre |
|---|---|---|
| Michael Lee Kim CPA | 2026-05-22 | Derniere video 2026-03-27, moins actif |
| Planico Cabinet de Services | 2026-05-22 | Derniere video 2026-05-19, cadence hebdomadaire FR |
| Retraite Quebec | 2026-05-22 | Derniere video 2026-03-04, cadence irreguliere FR officiel |
| Tanya Suelzle - ManTeamWealth | 2026-05-22 | Derniere video 2026-05-15 |
| TransCanada Wealth | 2026-05-22 | Derniere video 2026-04-30 |

## Chaines inactives

| Chaine | Statut | Derniere preuve locale |
|---|---|---|
| Canaccord Genuity Canada | Inactif connu | 2025-12-02 |
| Scott George - NovusPro | Inactif connu | Aucune date locale recente visible |

## Chaines sans videos longues detectees

| Chaine | Statut |
|---|---|
| Gouvernement du Quebec | 0 resultat en videos longues |
| Revenu Quebec | 0 resultat en videos longues |

## Priorites recommandees

### Priorite 1 - verifier manuellement ou rerun ciblé

- Michael Lee Kim CPA
- Planico Cabinet de Services
- Retraite Quebec
- Tanya Suelzle - ManTeamWealth
- TransCanada Wealth
- Darcy Bell Financial
- Joe Macek - iA Private Wealth
- Stone City Wealth
- Twain Ryan Lee

### Priorite 2 - confirmer la continuite apres mai

- Parallel Wealth
- Thomas Moncomble - Patrimoine

### Priorite 3 - hygiene du pipeline

- Traiter ou reclasser les 46 echecs de `failed_transcripts.json`
- Auditer le backlog de 378 IDs dans `missing_video_ids.txt`
- Corriger les fichiers avec date `0000-00-00` pour ameliorer la qualite du suivi

## Conclusion

Le pipeline semble vivant et utile, avec une bonne couverture visible sur une grande partie des chaines actives. En revanche, il est trop tot pour conclure que toutes les transcriptions de chaque chaine ont bien ete capturees depuis le 2026-04-01.

Le risque principal se concentre sur 9 chaines a revalider rapidement, plus le backlog technique des fichiers manquants ou en erreur.
