# DOT-002 — Correctifs prêts à qualifier (10 décembre 2026)

**Statut : préparés, testés hors réseau, non déployés.** Le dossier de production `C:\Users\riven\MonPlanRetraiteTranscriptMaster` est visible mais un test de création de fichier temporaire y est refusé. Aucun fichier de production n'a été modifié.

## Contenu

- `local_daily_import.py` et son diff : contrôle URL/ID/type/erreur de découverte, dédoublonnage, manifeste avant transcription, métadonnées et réconciliation des retours, date de découverte de secours, statut partiel en présence d'anomalies.
- `weekly_content_analysis.py` et son diff : racine officielle E: et refus des copies locales obsolètes si l'un des répertoires FR/EN est absent.
- `channel-references.patch` : quatre remplacements proposés d'après les sources publiques du rapport de réconciliation, non testés dans Apify. Scott/NovusPro et Finances Québec restent à confirmer; aucune suppression silencieuse ni changement des 23 autres références. La langue de sous-titres est inchangée en attendant qualification FR/EN.
- `deployment-manifest.json` : empreintes des originaux/candidats, deux fichiers de la vidéo `vkPOUBDpflQ` identifiés et vérifiés; cibles datées libres. Corriger uniquement la ligne de date et le nom de chaque fichier, en préservant son contenu, son encodage et l'historique du journal. Synchroniser ensuite l'index local lors de la prochaine exécution approuvée; aucun RAG lancé dans ce test.
- `test_patch_offline.py` : huit tests réussis, incluant rejeu des preuves du 7 décembre (14 vidéos sélectionnées, six erreurs rejetées, 14 résultats, zéro ID manquant, récupération de la date), test de manifeste avant le second appel simulé, validation des deux répertoires du blogue. Les 14 fichiers fictifs créés sont confinés au répertoire temporaire du test; aucune donnée du corpus ni du réseau utilisée pour la collecte.

## Activation à réaliser dans une session disposant des droits d'écriture

1. Vérifier les empreintes du manifeste et l'absence d'exécution hebdomadaire en cours; ne pas écraser de changements intervenus entre-temps.
2. Appliquer les deux correctifs de code; vérifier syntaxe et tests hors réseau. Ne pas lancer `--dry-run` du pipeline actif : son comportement historique commence par une découverte Apify payante.
3. Appliquer les quatre références étayées après vérification du format par l'acteur; laisser les deux autres en état explicitement non qualifié, sans les relancer pour ce pilote. Vérifier la langue FR/EN et le coût avant changement de stratégie.
4. Réparer la date sur les deux exemplaires locaux via contrôle ID/date et absence de collision; conserver le journal historique intact et créer un journal de correction séparé. 
5. Ne pas modifier la cadence du lundi ni les quatre veilles. Le prochain lot ordinaire permettra de valider le comportement en production; ne lancer aucun lot supplémentaire, aucune inférence lourde ni publication. 
