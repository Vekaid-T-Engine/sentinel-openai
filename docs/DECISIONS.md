# Décisions du candidat OpenAI

- Brief prioritaire : SENTINEL indépendant, FR/EN, aucune lecture de l'implémentation Claude ou modification de VEKAID.
- Architecture vanilla sans dépendance runtime : réduit surface d'attaque, poids, installation et maintenance.
- IndexedDB avec transaction et révision : persistance atomique et refus des écrasements concurrents.
- Pas de données d'exemple par défaut : tous les compteurs représentent les données locales saisies.
- Risque lié aux tâches : suppression restreinte. Actif supprimé : associations retirées, historiques conservés.
- Direction visuelle propre : bleu ardoise, blanc, accent citron vert limité aux actions/navigation ; cinq destinations principales, rapport et sauvegardes secondaires.
- Confidentialité : stockage en clair déclaré, aucun mot de passe demandé, aucun appel API métier.
- Publication privée Sites autorisée dans la commande initiale. Pas de nouveau dépôt utilisateur, aucun projet existant touché.
- Grille officielle 100 points prioritaire sur l'ancienne grille 50 points du PDF. Pas de comparaison VEKAID/Claude sans protocole commun.
- Reprise après interruption : dossier /workspace/sites supprimé par maintenance. Restauration depuis les appels d'écriture conservés, dans le répertoire scratch de la conversation. Pas de nouvelle conception. Les tests sont réexécutés ; aucun résultat antérieur n'est assimilé à une nouvelle preuve.
- Première tentative navigateur refusée par revue automatique pour quota. Aucun contournement, aucune validation navigateur revendiquée à cette étape.
