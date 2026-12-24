# DOT-002 — Réconciliation Apify du 7 décembre 2026

Contrôle en lecture seule le 10 décembre 2026 (Québec), après authentification par Gérald. Aucune exécution d’acteur ni collecte supplémentaire.

## Preuves

- Découverte : https://console.apify.com/actors/runs/Rm2p6LCwvZbUNlrk8 — dataset `cPxrSYvzkU6e8hKRi`, 111 lignes : 105 vidéos et 6 erreurs de chaîne `CHANNEL_DOES_NOT_EXIST` (champs type, title, date, id absents).
- Transcription : https://console.apify.com/actors/runs/f8ZRyQ3Nax7WBsdOK — dataset `QiFc6yJinCBydAj4F`; statut Succeeded, 20 requêtes réussies au sens du crawler, 14 enregistrements de sortie avec longueur positive.
- `../2026-12-10-dot002-apify-evidence/` contient une transcription structurée des métadonnées visibles en console : liste exacte des 20 URL, liste exacte des 14 IDs/dates/longueurs, six erreurs et date du lot de découverte. Ces fichiers sont des extraits de preuve, pas des exports intégraux de transcriptions.
- L’intersection des 14 IDs vidéo demandés et des 14 IDs retournés est complète; zéro vidéo individuelle manquante, six URL non-vidéo sélectionnées à tort. La couverture de toutes les chaînes surveillées n’est pas complète.
- La date `vkPOUBDpflQ`, `0000-00-00` dans les fichiers locaux et `N/A` dans le résultat de transcription, est `2026-12-03 21:00:28 UTC` dans le résultat de découverte, même ID/titre. Date locale et noms des fichiers restent à corriger de façon cohérente; pas de nouvelle collecte.

## Correction des sources à préparer

Privilégier les identifiants pérennes des chaînes plutôt que les handles modifiables. Les cinq correspondances publiques suivantes sont documentées, mais pas encore testées avec l’acteur Apify. Ne pas remplacer silencieusement une source non confirmée.

| Ancienne URL | Correspondance proposée | Preuve |
|---|---|---|
| @AaronWealthManagement | https://www.youtube.com/channel/UC41YopEoe0LdYf_20LfXNiQ | Renommée Canada Retirement Plans; https://aaronwealthmanagement.com/videos/ et https://www.youtube.com/watch?v=PcntY1yHrPg |
| @RealEstateTaxTips | https://www.youtube.com/channel/UCeF071nDgWkbpm4J65uLbmA | Cherry Chan, CPA; https://realestatetaxtips.ca/videos/ |
| @ScottGeorge-NovusPro | https://www.youtube.com/channel/UCMXfWd5Q_zxMjVu4jcaYLqw | Scott McCartney – Novus Pro, @Scott-NovusPro; confirmer continuité éditoriale avec l’ancienne chaîne avant remplacement |
| @RevenuQuebec | https://www.youtube.com/channel/UCtyVGGWAeXxDSGbdoId6PIw | @RevenuQuebecOfficiel; https://www.revenuquebec.ca/fr/salle-de-presse/galerie-dimages-et-de-videos/evenements/salons/ |
| @GouvQc | https://www.youtube.com/channel/UCgi4UW4SNeYNl4n-AEvgKoQ | Chaîne vérifiée Gouvernement du Québec, @gouvernementduquebec9928 |
| @FinancesQC | Aucun remplacement YouTube confirmé | privilégier site officiel https://www.finances.gouv.qc.ca/ pour veille réglementaire; ne pas inventer de chaîne |

## Cause et correction technique

`local_daily_import.py` (appelé par `local_weekly_import.py`) sélectionne les éléments à date invalide sans vérifier le type, l'erreur ou l’ID dans `recent_items()`. Les six erreurs de découverte sont transmises à `startUrls`. De plus, `save_transcripts()` ne réutilise pas les dates de découverte lorsqu'une date de transcription est absente. `subtitleLanguage: en` est fixe; prévoir un contrôle distinct FR/EN avant de qualifier les chaînes officielles francophones, sans nouvelle collecte durant ce pilote.

Avant activation : filtrer explicitement les lignes d’erreur et les URL sans identifiant vidéo, journaliser les erreurs de chaîne et les véritables IDs candidats/retournés/manquants, distinguer les anomalies de métadonnées de l'absence de transcription, rapprocher les dates par ID avec provenance, utiliser le chemin officiel du site E: dans l'analyse hebdomadaire. Ne jamais déduire des 94 écarts cumulés anciens que 94 vidéos uniques ont été perdues; ils peuvent inclure des erreurs de découverte. Fix à tester hors réseau avant changement du pipeline actif. Aucun changement au pipeline actif, aux transcriptions, aux quatre veilles, au blogue ou à la cadence.
