# Déploiement public de SENTINEL OpenAI

Le déploiement vise un dépôt exclusivement dédié à SENTINEL OpenAI. GitHub Pages fournit un site public à partir d'un dépôt public sur le plan GitHub Free. La source de publication est **GitHub Actions** dans les paramètres Pages du dépôt dédié. Aucun autre dépôt n'est concerné.

Le workflow `.github/workflows/pages.yml` valide les changements et publie depuis `main` seulement après réussite des tests du modèle, du contrôle statique et du test navigateur hors ligne. Le test Chromium utilise un contexte réseau isolé, un serveur local à GitHub Actions, une sonde non mise en cache et une donnée de recette. Il vérifie le rechargement d'une route par le service worker, une modification persistante pendant la coupure et le retour réseau. Le workflow conserve le résultat et une capture de recette. Seul `dist/` est publié.

La recette Chromium du workflow et la publication n'ont pas encore été exécutées sur GitHub. Le serveur de recette et les fichiers réels servis ont été vérifiés localement. Documentation officielle GitHub : https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

Une fois en ligne, la validation sur URL publique doit vérifier HTTPS, le démarrage dans le sous-chemin du dépôt, la réponse réelle du manifeste, le worker, les en-têtes effectivement servis et le chargement sans compte applicatif. La publication réussie est distincte de la validation d'installation et du mode avion sur un iPhone.

Pour ajouter l'icône après ouverture de l'URL HTTPS dans Safari, ouvrir le menu Partager et choisir « Sur l'écran d'accueil ». Safari crée l'icône par cette action. Les données sont locales à l'origine web, de sorte que le passage d'une origine de recette à une adresse publique requiert un export puis un import pour déplacer des registres.

État du 29 novembre 2026 : aucun dépôt GitHub dédié accessible n'a été trouvé. Le compte connecté est reconnu par le connecteur de fichiers GitHub. La création du dépôt et le réglage Pages ne sont pas couverts par ce connecteur, et la demande de connexion dans la session web a été déclinée. Aucun lien de production ni reçu de déploiement n'a été obtenu.
