# Sécurité — état vérifié et limites

29 tests modèle réussis ; validation stricte des imports, références et tailles. Le test de régression sauvegarde couvre un export proche de 2 Mo. Rendu des notes XSS littéral observé dans Chromium. Gate statique : absence des sinks HTML et signatures de secrets recherchés, CSP sans unsafe-inline/eval. Ces contrôles ne constituent pas un pentest.

Les données et sauvegardes sont non chiffrées, stockage local IndexedDB ; aucun secret ne doit être saisi. Le contrôle de révision est implémenté transactionnellement. Concurrence réelle multi-onglets et panne de stockage : pas de preuve navigateur complète.

Les en-têtes de sécurité attendus n'ont pas été observés sur le serveur de prévisualisation (passive-security.json). Les directives _headers sont présentes mais leur application en production n'est pas prouvée. Aucun déploiement final validé.
