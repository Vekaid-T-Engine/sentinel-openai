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

## Reprise sur bf0b3d0 et recette 1.0.2

Chaque ligne ci-dessous correspond à une observation dans Chromium 156 sur Linux. Des données de recette préfixées TEST ont été utilisées sur une origine isolée.

| Cas | Résultat observé |
| --- | --- |
| Création, modification, suppression à origine indisponible | Un actif créé et modifié en panne HTTP 503, puis supprimé. Rechargement réussi après chaque étape vérifiée. Voir OFFLINE-1.0.2.md. |
| Suppressions des autres registres | Action et incident supprimés, puis risque sans action supprimé, chaque suppression persistante au rechargement. Les contrôles antérieurs de restriction et d'annulation restent conservés ci-dessus. |
| Invalidité et focus | Titre composé d'espaces refusé. Attribut aria-invalid et focus sur le titre. Échap ferme le formulaire. Lien d'évitement sur Risques garde la route et focalise main. |
| Bilingue | Passage EN → FR. Rechargement dans Risques, interface FR et contenu utilisateur conservé. |
| Concurrence | Dans deux onglets, une modification en retard affiche le conflit, sans écraser l'écriture gagnante. Après fermeture du formulaire, valeur gagnante visible et focus sur le titre. |
| Restauration | Export téléchargé de 875 octets, format sentinel v1. Import invalide refusé. Après trois suppressions, import du vrai export, confirmation, rechargement et nouvel export. Les quatre collections sont strictement égales. Révision passée de 15 à 19. |
| Restauration à 2 Mo | IndexedDB réel dans une base de recette isolée. État à révision 9 inchangé après un import de 2 000 000 octets dont la nouvelle révision dépasserait la limite. Deux écritures concurrentes, un seul commit. Voir indexeddb-1.0.2.json. |
| Vues mobiles et desktop | 35 mesures, sept destinations × cinq largeurs. Aucun défilement horizontal dans les états testés. Voir viewport-matrix-1.0.2.json. |
| Rapport | HTML téléchargé, 2 559 octets, données présentes, notes échappées, aucun élément script et règle d'impression présente. Voir report-1.0.2.html. |

Coupure réseau complète, installation iOS physique, zoom à 200 %, contrôle par lecteur d'écran, aperçu papier natif, panne réelle de quota et CSS de réduction des mouvements en situation restent ouverts. Les contrôles statiques couvrent les règles de mouvement réduit, le manifeste, les icônes et les contrastes sélectionnés.

## Vérification supplémentaire des dialogues de la 1.0.2

Le 29 novembre, sur le shell du commit `56a7460310e027d68c512fa9b783c2affd859ced`, Chromium a ouvert les formulaires de création Actifs, Risques, Incidents et Actions aux largeurs 320 et 390 px. Les huit dialogues ont présenté un focus initial sur le premier champ. Chaque champ mesuré a un libellé et la référence à sa zone d'erreur. Les pages et dialogues ne débordaient pas horizontalement. Échap a fermé les huit dialogues. Les mesures sont dans narrow-dialogs-1.0.2.json. Le navigateur a perdu le focus d'un lien pendant une transition entre deux cadres de test. Le parcours restant a repris par le lien visible.

Le nouveau workflow prépare la coupure réseau réelle dans un contexte Chromium de GitHub Actions. Le serveur CI sert les mêmes octets de l'application sous un chemin de projet. La vérification HTTP locale a confirmé six réponses 200 et le refus d'un chemin test non publié. La suite Playwright est contrôlée syntaxiquement et attend son exécution distante. La coupure complète reste non validée dans les preuves acquises.
