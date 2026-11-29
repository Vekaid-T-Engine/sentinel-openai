# Sécurité — état vérifié et limites

29 tests modèle réussis ; validation stricte des imports, références et tailles. Le test de régression sauvegarde couvre un export proche de 2 Mo. Rendu des notes XSS littéral observé dans Chromium. Gate statique : absence des sinks HTML et signatures de secrets recherchés, CSP sans unsafe-inline/eval. Ces contrôles ne constituent pas un pentest.

Les données et sauvegardes sont non chiffrées, stockage local IndexedDB ; aucun secret ne doit être saisi. Le contrôle de révision est implémenté transactionnellement. Concurrence réelle multi-onglets et panne de stockage : pas de preuve navigateur complète.

Les en-têtes de sécurité attendus n'ont pas été observés sur le serveur de prévisualisation (passive-security.json). Les directives _headers sont présentes mais leur application en production n'est pas prouvée. Aucun déploiement final validé.

## Reprise sur bf0b3d0

Le rapport `passive-security-2026-11-29.json` remplace le diagnostic passif marqué par des erreurs de connexion dans l'ancien fichier, qui reste conservé. Un serveur HTTP local isolé a répondu 200 sur 11 ressources. Les cinq en-têtes recherchés sont absents de ce serveur de recette. La CSP de la page et les contrôles de rendu dominent les garanties vérifiées ici. La configuration `_headers` n'est pas une preuve d'application par GitHub Pages.

Le risque d'état irrécupérable au seuil de 2 Mo a été reproduit et corrigé avant l'écriture. Le test Chromium montre que l'import exact au plafond est rejeté s'il excède le plafond après changement de révision. L'ancien espace reste lisible et inchangé. Deux transactions concurrentes, ainsi que deux vrais onglets, ont été vérifiés. Le rapport exporté encode les notes HTML en texte.

ZAP et Bandit indisponibles dans le runtime. Aucun scan actif d'une cible externe. Aucune assertion sur TLS ou les en-têtes publics jusqu'au déploiement.
