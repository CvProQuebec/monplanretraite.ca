# Audit de fraîcheur du blogue — 2 août 2026

## Portée

- Inventaire local parcouru : 126 articles
- Articles FR : 62
- Articles EN : 64
- Objectif : repérer les contenus les plus sensibles aux dates, seuils fiscaux, plafonds et règles gouvernementales

## Résumé exécutif

Le blogue est globalement solide sur le fond, mais plusieurs articles réutilisent des chiffres 2026 sans toujours préciser s'il s'agit :

- du seuil applicable au revenu de 2026;
- du seuil de récupération utilisé pour les paiements de SV en cours;
- d'une projection annuelle publiée en début d'année.

Deux problèmes factuels prioritaires ressortent immédiatement :

1. La date limite REER 2025 est présentée comme le **3 mars 2026**, alors que la date officielle était le **2 mars 2026**.
2. Le dossier sur les gains en capital est formulé comme si la hausse du taux d'inclusion avait été "abandonnée", ce qui est trop affirmatif au regard des sources officielles consultées.

## Priorité 1 — Corrections à faire maintenant

### 1. Article FR sur les plafonds de cotisation

Fichier :
- `src/pages/blog/posts/fr/nouveaux-plafonds-de-cotisation-ce-que-ca-change-pour-vous.md`

Écarts à corriger :
- Remplacer la date limite REER du **3 mars 2026** par **2 mars 2026**
- Revoir le passage sur la récupération de la SV pour distinguer :
  - seuil lié au revenu de 2025 : **93 454 $**
  - seuil lié au revenu de 2026 : **95 323 $**
- Revoir le passage sur les gains en capital pour éviter d'affirmer que la mesure a été définitivement abandonnée sans nuance
- Revoir la mention sur la LCGE 2026, actuellement formulée comme "pas encore annoncée"

### 2. Article EN sur les plafonds de cotisation

Fichier :
- `src/pages/blog/posts/en/contribution-limits-2025.md`

Écarts à corriger :
- Replace RRSP deadline **March 3, 2026** with **March 2, 2026**
- Clarify the OAS recovery threshold timeline instead of presenting **$95,323** as the current blanket threshold
- Rework the capital gains section
- Recheck the LCGE wording for 2026

## Priorité 2 — Cluster SV / récupération / décaissement

Le plus gros bloc à harmoniser est la récupération de la SV. J'ai repéré **28 articles** qui mentionnent **95 323 $** ou **95323**.

Exemples de fichiers touchés :
- `src/pages/blog/posts/fr/la-securite-de-la-vieillesse-sv-ce-que-vous-devez-savoir.md`
- `src/pages/blog/posts/fr/l-impot-a-la-retraite-ce-qui-change.md`
- `src/pages/blog/posts/fr/comment-optimiser-vos-prestations-rrq-rpc-et-securite-de-la-vieillesse-le-guide-strategique-complet.md`
- `src/pages/blog/posts/fr/reer-vs-celi-le-guide-decisionnel-complet-pour-maximiser-votre-epargne-retraite.md`
- `src/pages/blog/posts/fr/ferr-strategie-decaissement-eviter-la-bombe-fiscale-de-votre-reer.md`
- `src/pages/blog/posts/fr/rrq-et-rpc-quand-les-demander-pour-en-avoir-le-maximum.md`

Recommandation éditoriale :
- Harmoniser la formulation partout avec cette logique :
  - **93 454 $** : seuil basé sur le revenu de 2025, utilisé pour la période de paiements de SV de juillet 2026 à juin 2027
  - **95 323 $** : seuil basé sur le revenu de 2026, utilisé pour la période de paiements de SV de juillet 2027 à juin 2028
- Si l'article parle de "planification 2026", conserver **95 323 $** est acceptable, mais il faut l'écrire explicitement comme **seuil fondé sur le revenu 2026**

## Priorité 3 — Vérification secondaire

Articles à revérifier, car ils combinent plusieurs chiffres annuels :

- `src/pages/blog/posts/fr/celiapp-guide-complet-parents-jeunes-adultes-acheteurs.md`
- `src/pages/blog/posts/fr/cri-et-frv-comment-debloquer-vos-fonds-de-pension-immobilises.md`
- `src/pages/blog/posts/fr/planifier-sa-retraite-travailleur-autonome-incorpore-quebec.md`
- `src/pages/blog/posts/fr/comment-economiser-sur-vos-impots-de-retraite.md`
- `src/pages/blog/posts/fr/budget-retraite-ce-qui-change-vraiment.md`

Pourquoi :
- ces articles mélangent plafonds, pensions, récupération, règles de décaissement ou exemptions fiscales;
- ils sont utiles commercialement et méritent une précision irréprochable.

## Sources officielles validées

### ARC / Canada

- Dates importantes pour les particuliers :
  - <https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/important-dates-individuals.html>
- Limites REER / CELI / YMPE :
  - <https://www.canada.ca/en/revenue-agency/services/tax/registered-plans-administrators/pspa/mp-rrsp-dpsp-tfsa-limits-ympe.html?lang=en>
- CELI :
  - <https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/tax-free-savings-account/contributing/calculate-room.html>
- CELIAPP :
  - <https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account.html>
- Report des droits CELIAPP :
  - <https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account/contributing-your-fhsa.html>
- Déductions CELIAPP reportées :
  - <https://www.canada.ca/en/revenue-agency/services/tax/individuals/topics/first-home-savings-account/tax-deductions-fhsa-contributions.html>
- Impôt de récupération de la SV :
  - <https://www.canada.ca/en/services/benefits/publicpensions/old-age-security/recovery-tax.html>
  - <https://www.canada.ca/fr/services/prestations/pensionspubliques/securite-vieillesse/impot-recuperation.html>
- Mise à jour de l'administration de l'ARC sur les gains en capital :
  - <https://www.canada.ca/en/revenue-agency/news/newsroom/tax-tips/tax-tips-2025/update-cra-administration-proposed-capital-gains-taxation-changes.html>
- Report annoncé par le ministère des Finances :
  - <https://www.canada.ca/fr/ministere-finances/nouvelles/2025/01/le-gouvernement-du-canada-annonce-le-report-de-la-mise-en-uvre-du-changement-au-taux-dinclusion-des-gains-en-capital.html>

### Retraite Québec

- Montants, prestations et données de base :
  - <https://www.retraitequebec.gouv.qc.ca/fr/montants-prestations-et-donnees-base>
- Caractéristiques du FRV :
  - <https://www.retraitequebec.gouv.qc.ca/fr/professionnels-et-employeurs/professionnels-concernes-regimes-retraite/cri-et-frv/caracteristiques-frv>

## Prochains sujets de rédaction prioritaires

### 1. Mise à jour annuelle 2027 des plafonds et seuils

Pourquoi :
- fort potentiel SEO;
- forte intention utilisateur;
- excellent article pivot vers les outils.

Angle :
- "Plafonds REER, CELI, CELIAPP, SV, RRQ et impôt : ce qui change en 2027"

### 2. La récupération de la SV expliquée sans jargon

Pourquoi :
- sujet critique pour les 60-75 ans;
- très lié aux outils de décaissement;
- bon potentiel de conversion vers accompagnement professionnel.

Angle :
- différence entre année de revenu, seuil publié et période de versement;
- exemples simples avec 85 000 $, 95 000 $, 105 000 $ et 120 000 $.

### 3. REER avant 71 ans : combien retirer chaque année pour lisser l'impôt

Pourquoi :
- intention transactionnelle forte;
- parfait pont avec vos outils FERR, ordre de retrait et optimisation fiscale.

### 4. CELIAPP vs aide parentale directe

Pourquoi :
- bon angle intergénérationnel;
- attire les 50-70 ans qui veulent aider un enfant ou petit-enfant.

### 5. Que faire de son REER, CRI, régime d'employeur et CELI dans les 3 ans avant la retraite

Pourquoi :
- sujet très concret;
- parfaitement aligné avec votre clientèle ouvrière et peu technophile;
- forte valeur de "checklist pratique".

### 6. Travailleurs autonomes et incorporés : salaire, dividendes, REER, CELI et décaissement

Pourquoi :
- forte demande pratique;
- bon angle fiscal;
- peut faire le lien avec l'outil dédié déjà créé.

## Recommandation de séquence

1. Corriger immédiatement les 2 articles "plafonds de cotisation" FR et EN
2. Harmoniser ensuite tout le cluster SV / récupération / décaissement
3. Publier ensuite 2 nouveaux articles à forte demande :
   - récupération de la SV expliquée simplement
   - mise à jour annuelle des plafonds et seuils

## Limite de cet audit

Cet audit a vérifié en priorité les contenus les plus sensibles au temps et aux règles fiscales. Il ne constitue pas encore une révision mot à mot de chacun des 126 articles. La prochaine passe logique consiste à traiter les clusters à haut risque, puis à valider le reste par familles thématiques.
