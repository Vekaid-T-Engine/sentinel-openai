# Architecture et frontières de confiance

## Modules

- `index.html` : document sémantique initial, CSP, manifeste et chargement module.
- `app.js` : rendu DOM par `createElement`/`textContent`, navigation hash, formulaires, recherche, pagination, exports et confirmations.
- `model.js` : schéma exact, validation, score, mutations pures, références et métriques.
- `storage.js` : IndexedDB `sentinel-workspace-v1`, store `workspace`, enregistrement `current`.
- `i18n.js` : dictionnaires FR/EN de mêmes clés.
- `style.css` : design system responsive, focus, mode impression et reduced motion.
- `sw.js` : cache du shell public exclusivement, cache versionné, hors ligne.

## Données

Objet `format: sentinel`, `version: 1`, `revision` entière, quatre tableaux : assets, risks, incidents, tasks. Unicité globale des identifiants. 1 000 lignes maximum par registre, 2 000 000 octets UTF-8 pour la sauvegarde. Champs et types explicitement autorisés. Dates calendaires strictes. Aucune migration implicite d'un format inconnu.

Une mutation lit la révision courante et écrit dans une même transaction readwrite. Une révision différente refuse l'écriture ; pas de remplacement silencieux d'une modification concurrente. L'état en mémoire n'est actualisé qu'à transaction complétée. BroadcastChannel actualise les vues ouvertes, sans changer un formulaire en cours.

## Frontières

1. Données utilisateur / fichiers JSON non fiables → validation stricte du modèle.
2. Données validées → nœuds texte DOM, jamais HTML interprété.
3. IndexedDB → données propres à l'origine ; stockage non chiffré, appareil/session à protéger.
4. Service worker → liste fixe de ressources publiques ; aucune sauvegarde de données privées dans CacheStorage.
5. Hébergeur → HTTPS et accès privé gérés par Sites, sans secret dans le code.

Pas de backend, SQL, OAuth applicatif, paiement, IA, scan ou exécution de commandes. Les contrôles correspondant à ces composants sont non applicables, à réévaluer s'ils sont introduits.
