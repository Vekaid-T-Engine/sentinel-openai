# Recette Chromium réelle — 28 novembre 2026

Cible isolée `http://127.0.0.1:4173/`, navigateur cloud piloté via CUA. Données exclusivement créées pour test (préfixe TEST). Aucune donnée utilisateur ou résultat simulé.

Résultats observés à 15:55–15:57 UTC :
- Premier démarrage vide : quatre compteurs zéro, états vides réels, statut service worker disponible hors ligne.
- Formulaire actif vide refusé, erreur inline, focus sur nom.
- Création actif, modification nom, rechargement : valeur persistée.
- Charge XSS dans notes `<img src=x onerror=alert(1)> <script>alert(2)</script>` affichée littéralement, y compris rapport ; aucun dialogue exécuté.
- Création risque 5×5 lié à actif, création action liée au risque, création incident lié à actif.
- Dashboard : 1 actif, 1 risque/1 critique, 1 incident, 1 action/1 retard.
- FR→EN puis reload : langue EN conservée, données inchangées.
- Export JSON téléchargé réellement.
- Fichier JSON invalide importé : rejet explicite, données conservées.
- Suppression risque avec action : bloquée avec explication.
- Suppression actif annulée : conservé ; confirmée : actif retiré, risque conservé avec « No related asset ».
- Restauration du JSON exporté, confirmation et reload : quatre compteurs à 1, références actif rétablies dans le rapport.
- Export HTML réellement téléchargé.

Logs observés : erreurs du content-script d'une extension du navigateur (« Error sending browser metadata to extension »), aucune erreur de l'application dans la sortie collectée. Ne pas confondre ces erreurs d'infrastructure avec un test application rouge.

Capture desktop réelle : dashboard-desktop.jpg. Un premier appel capture fullPage a expiré ; la capture viewport suivante a réussi.

## Compléments acquis avant la reprise

- Tableau de bord aux cinq largeurs de cadre 320, 390, 430, 768, 1440 : pas de dépassement horizontal mesuré (viewports.json). Capture mobile-viewports.jpg. Cela ne valide pas toutes les vues à toutes les largeurs.
- Action terminée, incident résolu et risque changé à 1×1 : résultats visibles. Recherche sans résultat puis remise à zéro observée. Échap ferme le dialogue et rend le focus au bouton Edit.
- Rechargement hors ligne après arrêt de la prévisualisation : observation refusée par la politique du navigateur. Résultat NON VALIDÉ. Le message de disponibilité du service worker ne remplace pas ce test. Aucun contournement effectué.

## Contrôles restant ouverts

Hors ligne réel ; installation iPhone/Safari ; navigation clavier complète (lien d'évitement à vérifier) ; toutes vues aux cinq largeurs ; impression effective et mouvement réduit ; concurrence et erreur de stockage réelles ; en-têtes et validation du déploiement. Les résultats navigateur précédents précèdent le correctif final de sauvegarde : ce correctif a un test modèle réussi, pas une nouvelle recette navigateur complète.
