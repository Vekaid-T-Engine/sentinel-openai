# Notes de version

## 1.0.2 — 29 novembre 2026

- Préserve l'état IndexedDB si un import dépasse la limite après changement de révision.
- Utilise le shell mis en cache lors d'un rechargement direct des registres.
- Indique que le mode hors ligne est prêt lorsque le worker du site contrôle la page.
- Maintient le focus sur la vue courante et actualise les données après un conflit.
- Ajoute la recette Chromium, la revue indépendante et le workflow GitHub Pages.

## 1.0.0 — candidat du 28 novembre 2026

Implémentation initiale : inventaire, registre de risques, incidents, actions correctives liées aux risques, dashboard calculé, recherche et pagination, sauvegarde JSON versionnée avec validation stricte, rapport HTML et impression, FR/EN, PWA locale hors ligne. Stockage non chiffré explicitement annoncé.

État de validation et de publication : voir `evidence/` ; l'implémentation ne constitue pas à elle seule une recette réussie.

Corrections après revue indépendante : cibles d'en-tête portées à 44 px, libellés du dock mobile portés à 12 px, champ impact correctement ciblé lors d'une erreur de score. Contrôles existants conservés.
