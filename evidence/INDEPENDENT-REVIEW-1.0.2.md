# Revue indépendante de la reprise

Revue séparée par un agent Codex en lecture seule sur `bf0b3d08e1d3bf39eb5b513f2a928cad5f851ce5`. Périmètre limité au code et aux preuves SENTINEL OpenAI. Les correctifs et la recette navigateur qui suivent ont été exécutés par l'agent principal.

| Constat | Correctif | Preuve de suivi |
| --- | --- | --- |
| Import à 2 000 000 octets validé avant changement de révision. Le passage de 0 à 10 pouvait faire écrire un état de 2 000 001 octets que le prochain chargement refusait. | Nouvelle validation avant l'écriture dans la même transaction. En cas de dépassement, la transaction est annulée. | Reproduction du calcul en Node par le relecteur, puis rejet et état antérieur intact dans IndexedDB, à la révision 9. |
| Le lien d'évitement déclenchait le routeur et renvoyait au tableau de bord. | Le lien place le focus sur le contenu de l'écran courant. | Chromium, Entrée sur le lien, focus `main`, écran Risques conservé. |
| L'attente de `serviceWorker.ready` pouvait rester indéfinie après l'échec d'installation. | État prêt conditionné au contrôle effectif de la page. Un worker qui abandonne l'installation affiche l'état d'échec lorsqu'aucun contrôleur ne subsiste. | Installation et contrôle effectifs observés. Panne d'installation dès la première visite non testée. |
| Les notifications reçues pendant un formulaire pouvaient être perdues. La fermeture restait possible pendant une écriture. | Actualisation différée pendant le dialogue et verrouillage des boutons de fermeture et d'Échap pendant l'écriture. | Deux onglets ont affiché l'erreur de conflit et conservé la valeur gagnante après fermeture. Course de fermeture à l'instant exact du commit non reproduite. |

Le cache du shell ne contient aucune donnée métier. Les en-têtes du serveur public et les comportements natifs d'iOS restent hors de la preuve actuelle.
