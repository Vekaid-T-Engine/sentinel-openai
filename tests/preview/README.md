# Rejouer la recette Chromium

Cette recette utilise exclusivement une copie temporaire de SENTINEL sur un environnement de test. Les scripts de recette ne sont pas dans le paquet de production.

1. Copier `dist/` et `tests/preview/` dans un répertoire temporaire, en conservant les chemins. Copier à nouveau le contenu de `dist/` sous `dist/sentinel-openai/`, et sous `dist/sentinel-timing-1/`, `dist/sentinel-timing-2/`, `dist/sentinel-timing-3/`. Copier les fichiers `qa-matrix.*` et `qa-timing.*` dans le `dist/` temporaire uniquement.
2. Démarrer `tests/preview/serve.py` via la prévisualisation autorisée. Ce serveur est destiné uniquement à la recette locale. Garder le trafic hors des cibles tierces.
3. Charger `/sentinel-openai/#assets` en ligne et attendre le contrôle par le worker. `/qa.html` contient le contrôle IndexedDB dans une base séparée et la sonde d'origine.
4. Créer le fichier vide `tests/preview/.origin-outage` dans la copie temporaire. Observer 503 pour la sonde et les fichiers servis par l'origine. Ouvrir le lien du registre des actifs et recharger sans arrêter le relais. Vérifier la conservation des données. Supprimer le fichier après la recette.
5. `/qa-matrix.html` mesure toutes les destinations. `/qa-timing.html` mesure trois paires de démarrages, sur des scopes n'ayant pas encore installé leur worker.

Le test d'origine indisponible couvre l'usage du cache pendant une panne serveur. Le contrôle de coupure réseau complète requiert un environnement de test autorisant explicitement cette coupure. Ne pas transposer le test de panne comme preuve d'un test en mode avion.
