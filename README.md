# SENTINEL — Cyber workspace

PWA indépendante de gestion de cybersécurité pour petite entreprise. Français / anglais. Aucun compte applicatif, serveur métier, scan, API externe ou dépendance JavaScript. Aucun coût supplémentaire engagé.

## Utilisation

1. Recensez vos équipements, applications, données ou services dans **Actifs**.
2. Décrivez vos **Risques**. Probabilité et impact vont de 1 à 5 ; leur produit donne le score de 1 à 25.
3. Ajoutez des **Actions** liées aux risques et consignez vos **Incidents**.
4. Le tableau de bord calcule ses compteurs à partir de vos enregistrements.
5. **Rapport** : impression / PDF via le navigateur, export HTML autonome.
6. **Sauvegardes** : export JSON versionné et restauration validée avant remplacement.

Une sauvegarde remplace l'espace courant après confirmation. Exportez avant. Les tâches doivent être rattachées à un risque ; on ne peut pas supprimer un risque avec des tâches. Supprimer un actif conserve les risques et incidents et enlève leur association.

## Confidentialité

Données IndexedDB propres au navigateur et à l'origine, **non chiffrées**. N'enregistrez aucun secret, mot de passe ou jeton. Aucun envoi des registres par l'application. Les exports JSON/HTML restent en clair. L'effacement des données du navigateur peut tout supprimer. Les onglets concurrents sont protégés par comparaison de révision dans une transaction unique. Pas de synchronisation entre appareils.

L'hébergement Sites est privé au propriétaire ; sa porte d'accès peut demander une connexion ChatGPT. Ce contrôle d'hébergement est distinct de l'application, qui n'a pas de compte et peut être servie par tout serveur statique HTTPS.

## Exécution locale

Pré-requis : Node.js 20+ pour les tests, Python 3 ou un serveur statique pour le site.

```sh
npm test
npm run check
python3 -m http.server 8000 --directory dist
```

Ouvrir `http://localhost:8000`. Le service worker requiert HTTPS ou localhost. Ouvrir directement `index.html` via `file://` n'est pas un mode pris en charge. Pas d'installation npm nécessaire.

## Installation mobile

Sur iPhone : ouvrir dans Safari, Partager, Sur l'écran d'accueil. Attendre le statut de disponibilité hors ligne après le premier chargement complet. L'installation sur iPhone physique doit être distinguée des tests Chromium ; voir preuves.

## Tests et preuves

- `tests/model.test.mjs` : tests indépendants du modèle, imports, limites, relations et langues.
- `tests/static-check.mjs` : gate statique, syntaxe, CSP, PWA, budgets et contrastes déclarés.
- `tests/ACCEPTANCE.md` : protocole navigateur ; sa présence ne signifie pas réussite.
- `evidence/` : résultats réellement collectés, limites et commit de référence.
- `docs/WORKFLOW-TRACEABILITY.md` : applicabilité des 103 chapitres V6.

## Maintenance et rollback

Modifier les fichiers canoniques dans `dist/`, incrémenter la version du cache `sw.js` quand le shell change, conserver l'origine et les clés IndexedDB. Tester sauvegarde/restauration avant migration du schéma. Tout schéma inconnu est refusé. Le rollback applicatif consiste à redéployer la version source précédente ; les données utilisateur sont locales et ne sont pas restaurées par ce rollback. Une migration future doit donc être rétrocompatible ou accompagnée d'une sauvegarde.

Ne jamais déployer les données de test comme données initiales. Aucun échantillon n'est préchargé.

## Publication sur GitHub Pages

Le workflow dans `.github/workflows/pages.yml` publie depuis `main` après réussite des tests du modèle, du contrôle statique et de la recette Chromium hors ligne. Voir [préparation, statut et vérifications de production](docs/GITHUB-PAGES.md) et [auto-évaluation](evidence/ASSESSMENT.md).
