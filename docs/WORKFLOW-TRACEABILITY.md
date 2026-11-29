# SENTINEL — traçabilité du Workflow Universel V6

Référence : document fourni de 54 pages, 103 chapitres, lu intégralement. Produit : nouvelle PWA indépendante, gestion cyber pour petites entreprises, français et anglais, données locales, sans API externe ni compte applicatif. Cette matrice décrit l’applicabilité ; **« applicable » ne signifie pas « testé »**. Les résultats d’exécution et leurs limites doivent être lus dans les preuves de livraison. Une exigence sans preuve n’obtient pas de crédit au barème.

## Sources et arbitrages

- `VEKAID_Workflow_Universel_V6.pdf`, SHA-256 `de4f9414489ca966d5eaaf606b923b28afe26e9b4c957c03d168bee3d8309417`.
- `CHALLENGE.md`, SHA-256 `0fb782d57096a2c1d44bf2a4f1250b2b70c01a6dd53633532922a2d6069347de`.
- Instruction de cette mission : construire SENTINEL isolément, ne modifier aucun projet existant, ne consulter aucun travail du candidat Claude, déployer et livrer des preuves. Elle prime sur les chemins, priorités et historiques propres à VEKAID présents dans le PDF.
- La grille officielle du challenge sur 100 remplace la grille historique sur 50. L’auto-évaluation n’est ni une certification ni une comparaison aveugle avec un autre candidat.
- FR/EN remplace les 16 langues/RTL de VEKAID. PWA remplace les exigences SwiftUI/App Store. Les contrôles serveur sont conditionnels à un serveur applicatif ; les protections de l’hébergeur restent distinctes du code local.
- Aucun résultat ancien de VEKAID, Cosy Corner ou d’un autre agent n’est réutilisé comme preuve SENTINEL. Les sources vidéo mentionnées par le PDF n’ont pas été consultées ; aucune transcription ou analyse nouvelle de ces vidéos n’est revendiquée.
- L’application ne chiffre pas les données au repos. Le navigateur et ses extensions autorisées peuvent y accéder ; ne pas saisir de mots de passe, clés, jetons ni secrets. La sauvegarde JSON est elle aussi en clair.
- Le site est livré avec l’audience autorisée par la plateforme. Un éventuel contrôle d’accès de l’hébergement n’est pas un compte ajouté à SENTINEL ; le fonctionnement local après chargement reste un contrôle séparé.

## Index précis des preuves

Lecture de code effectivement réalisée pour cette matrice : `dist/model.js`, `dist/storage.js` et `tests/model.test.mjs`. Elle établit la présence des mécanismes ci-dessous, **pas leur réussite en navigateur** :

- `dist/model.js` : schéma `sentinel` version 1, quatre collections, 1 000 entrées maximum par collection, limite UTF-8 de 2 000 000 octets, liste explicite de champs, rejet des références pendantes, scores entiers 1–5, compteurs dérivés, restrictions de suppression.
- `dist/storage.js` : base IndexedDB indépendante `sentinel-workspace-v1`, transaction unique lecture/comparaison de révision/validation/écriture, rejet d’un état concurrent périmé, succès annoncé à `oncomplete`, arrêt de transaction sur erreur. La présence de ces fonctions ne prouve pas à elle seule la résistance à une panne ou le fonctionnement sur Safari.
- `tests/model.test.mjs` : cas indépendants couvrant score, imports, bornes, mutations, références et compteurs ; leur résultat d’exécution doit être vérifié dans `evidence/qa-results.txt`.

Emplacements de livraison communiqués par le coordinateur, à confronter aux fichiers finaux :

| Domaine | Sources ou preuves attendues |
| --- | --- |
| Modèle et sauvegardes | [model.js](../dist/model.js), [storage.js](../dist/storage.js), [tests indépendants](../tests/model.test.mjs) |
| UI et localisation | [index.html](../dist/index.html), [app.js](../dist/app.js), [style.css](../dist/style.css), [i18n.js](../dist/i18n.js) |
| PWA et offline | [service worker](../dist/sw.js), [manifest](../dist/manifest.webmanifest), `dist/icons/*.png` |
| Gate et sécurité | [contrôle statique](../tests/static-check.mjs), [résultats QA](../evidence/qa-results.txt), [sécurité](../evidence/SECURITY.md) |
| Navigateur et rendu | [validation navigateur](../evidence/BROWSER-VALIDATION.md), captures desktop/mobile dans `evidence/` |
| Performance | [mesures](../evidence/PERFORMANCE.md) |
| Architecture et choix | [architecture](ARCHITECTURE.md), [décisions](DECISIONS.md) |
| Utilisation et release | [README](../README.md), [changelog](../CHANGELOG.md), SHA et reçu de déploiement dans le dossier final |

## Matrice des 103 chapitres

La colonne « preuve / contrôle » désigne une preuve source déjà disponible ou le contrôle à retrouver dans la livraison. La mention **à vérifier** ne doit pas être interprétée comme une réussite.

| N° | Chapitre | Statut | Application / exclusion motivée | Preuve / contrôle |
| --- | --- | --- | --- | --- |
| 1 | À quoi sert ce document | Applicable | Lire le référentiel et le réutiliser pour un nouveau produit ; la reprise du dépôt VEKAID est exclue par la mission. | Lecture intégrale du PDF fourni ; empreinte ci-dessus et présente matrice. |
| 2 | Positionnement de VEKAID | Non applicable | SENTINEL gère actifs, risques, incidents et remédiations ; aucun Work/Learn/Studio VEKAID à reprendre. | Périmètre explicite du `CHALLENGE.md`. |
| 3 | Principes non négociables | Applicable | Exécuter, préserver les données, refuser secrets et dépenses, garder des preuves ; branding VEKAID exclu. | Sources, tests et rapport de livraison à vérifier ; indépendance imposée par le brief. |
| 4 | Architecture actuelle | Non applicable | Pas de migration V22/V23 : application neuve et isolée. | Le brief exige un nouvel environnement ; aucun fichier VEKAID consulté. |
| 5 | Données locales | Applicable | Données structurées locales, schéma versionné, sauvegarde et restauration ; aucune migration de la base VEKAID. | `dist/storage.js` et `dist/model.js` lus ; exécution persistance/round-trip à vérifier dans les preuves. |
| 6 | Interface et identité visuelle | Applicable | Identité propre à SENTINEL, navigation mobile, animations utiles, reduced motion ; palette et radar VEKAID non imposés. | CSS, captures mobile/desktop et tests reduced motion à vérifier. |
| 7 | Animation de lancement | Non applicable | Le splash canonique VEKAID n’appartient pas à SENTINEL ; aucun besoin d’une animation bloquante. | Périmètre indépendant du brief ; revue visuelle propre au produit. |
| 8 | UX issue des vidéos de référence | Applicable | Hiérarchie lisible, actions explicites, formulaires groupés, états vides et retour d’enregistrement réel. | Parcours CRUD, captures et validation des formulaires à vérifier. |
| 9 | Learn et système de preuves | Non applicable | Pas de portefeuille de compétences. Les compteurs cyber doivent néanmoins compter les données réelles. | Périmètre du brief ; compteurs testés au titre des chapitres 8 et 57. |
| 10 | Work : ticket technique | Applicable | Cadrage des tâches de construction et des remédiations ; pas de copie du module Work. | Brief, tâches liées aux risques et tests de liaison à vérifier. |
| 11 | Studio et Release & Discover | Applicable | Pipeline build/test/secure/deploy/prove, métadonnées et accessibilité ; studios créatifs exclus. | Pack source, manifest, rapport de validation et état de déploiement à vérifier. |
| 12 | Sécurité et qualité | Applicable | Surface statique, HTTPS hébergé, CSP, absence de secrets/eval, cache versionné et limites du stockage local. | Analyse statique, contrôles passifs et notice de confidentialité à vérifier. |
| 13 | Quality Gate | Applicable | Gate reproductible pour fichiers PWA, JSON, secrets, CSP, références et poids ; ne pas inventer un run GitHub. | `tests/model.test.mjs`, `tests/static-check.mjs` et `evidence/qa-results.txt` à vérifier ensemble. |
| 14 | Workflow GitHub et déploiement | Applicable | Versionner source/cache et vérifier la publication réelle. Les écritures dans VEKAID et GitHub Pages ne s’appliquent pas. | SHA du dépôt SENTINEL et reçu du déploiement à vérifier ; aucun merge VEKAID. |
| 15 | Règle de nettoyage | Applicable | Une implémentation par fonction, modules séparés et absence de variantes obsolètes. | Arborescence et revue statique à vérifier. |
| 16 | Workflow d’analyse de vidéos et de références | Non applicable | Aucune vidéo à analyser dans le pack ; ne pas consulter les travaux du concurrent. | Le ZIP fourni contient le PDF et le brief, pas de vidéo. |
| 17 | Workflow réutilisable pour un futur client | Applicable | Appliquer cadrage, design propre, construction, tests, sécurité, publication et preuves à la PWA cyber. | Décisions et dossier de livraison à vérifier ; pas de résultat commercial prétendu. |
| 18 | Exemple restaurant | Non applicable | SENTINEL n’est ni un restaurant ni un site de réservation. | Périmètre du `CHALLENGE.md`. |
| 19 | État récent des versions | Non applicable | Historique VEKAID V23.1–V23.9, sans valeur de validation pour SENTINEL. | PDF, chapitre 19 ; aucune reprise de ces résultats. |
| 20 | Ce qu’il ne faut pas casser | Applicable | Préserver données locales, confidentialité, offline et safe areas. Les modules historiques VEKAID ne sont pas concernés. | `dist/model.js` / `dist/storage.js` lus ; résultats sauvegarde/persistance et responsive dans `evidence/` à vérifier. |
| 21 | Priorités futures recommandées | Applicable | Modularité, CSP sans script inline, tests de sauvegarde, design system et audits mesurés dès la V1. | Modules, CSS et preuves d’audit à vérifier. |
| 22 | Prompt de reprise dans une nouvelle conversation | Non applicable | Prompt de reprise VEKAID incompatible avec l’indépendance explicite du challenge. | Instruction utilisateur et règles d’arbitrage ci-dessus. |
| 23 | Checklist de reprise rapide | Applicable | Référentiel lu ; version, SHA, gate et cache propres à SENTINEL à vérifier. Pas de reprise VEKAID. | Présente matrice et manifeste de livraison à vérifier. |
| 24 | Résumé en une phrase | Applicable | Produit maintenable, mobile, documenté et appuyé sur des preuves plutôt que déclarations. | Dossier final et limites documentées à vérifier. |
| 25 | Extension normative — 25 novembre 2026 | Applicable | Donner une identité propre au produit ; ne pas traiter les états historiques comme une vérification actuelle. | Arbitrages de cette matrice ; captures SENTINEL à vérifier. |
| 26 | Workflow séquentiel et benchmark | Applicable | Architecture/menaces, direction visuelle, implémentation, revue de sécurité et revue du rendu ; aucun benchmark concurrent autorisé. | Décisions et preuves de rendu/sécurité à vérifier ; absence de comparaison revendiquée. |
| 27 | Grille de validation sur 50 | Non applicable | Remplacée par le barème officiel sur 100 du challenge. Le blocage en cas de perte de données/faille critique reste applicable. | Section Scoring du `CHALLENGE.md` ; évaluation finale à vérifier. |
| 28 | Sécurité — contrôles 37 à 54 de la vidéo Part 3 | Applicable | Dépendances, imports bornés, champs autorisés, sauvegardes, rendu inerte, confidentialité et headers ; OAuth/tenant sans objet. | `dist/model.js` et `tests/model.test.mjs` lus : champs/limites/références ; résultats QA et `evidence/SECURITY.md` à vérifier. |
| 29 | Contrôles complémentaires et applicabilité | Applicable | Priorité XSS, JSON, stockage, cache et CSP ; absence de backend justifie CSRF/SSRF serveur et sessions applicatives N/A. | Matrice sécurité et preuves passives à vérifier. |
| 30 | Personas et routage local — nouvelle vidéo | Applicable | Tickets bornés pour construction/documentation/QA ; aucun Ollama, routage local ou gain de tokens prétendu. | Délégation de cette matrice limitée à un fichier ; aucun modèle local installé. |
| 31 | Procédure permanente et passation | Applicable | Reprise traçable, preuves et limites ; pas de nouvelle vidéo ni modification d’un ancien dépôt. | Matrice et dossier de passation à vérifier. |
| 32 | Séquences obligatoires | Applicable | Cadrage, menaces, design, build, tests, correction, rendu et livraison sont requis. | Chronologie et preuves de livraison à vérifier. |
| 33 | Architecture et profils | Applicable | Profil PWA : cache versionné, stockage local, offline, sauvegardes et safe areas ; SaaS/commerce/cloud exclus. | Brief et modules PWA à vérifier. |
| 34 | Sécurité universelle — conception | Applicable | Définir flux navigateur, stockage local, import non fiable, suppression et backup. Authentification/tenant serveur non applicables. | Architecture et modèle de menaces à vérifier. |
| 35 | Sécurité universelle — implémentation | Applicable | Validation stricte, limites, sorties texte et CSP ; SQL, shell distant, OAuth et cookies applicatifs absents. | Analyse du code, tests d’injection et contrôle de headers à vérifier. |
| 36 | Sécurité universelle — exploitation | Applicable | Tests reproductibles, analyse statique, restauration et rollback ; aucun scan actif de tiers. | Logs du gate et notice d’exploitation à vérifier. |
| 37 | Identité, UI et motion | Applicable | Marque propre, états vide/erreur/succès, clavier, focus, zoom, safe areas et reduced motion. | Captures et parcours UI à vérifier ; iPhone physique non démontré ici. |
| 38 | Données, contenu et conformité | Applicable | Aucun faux chiffre/avis ; données créées par l’utilisateur, notice de confidentialité, pas de secrets ni tracking ajouté. | État vide initial, compteurs dérivés et notice à vérifier. Pas d’avis juridique revendiqué. |
| 39 | Production et exploitation | Applicable | Tests, budgets, métadonnées adaptées à une app privée, backup, rollback et vérification du déploiement distincte. | Rapports et reçu de publication à vérifier. |
| 40 | IA et orchestration | Applicable | Le coordinateur attribue des tâches bornées et contrôle leurs sorties ; aucun modèle local ou gain annoncé. | Délégation documentation sur un seul fichier, revue finale par le coordinateur. |
| 41 | Registre de capitalisation | Non applicable | Registre vidéo hors périmètre ; les deux sources du challenge sont identifiées et hachées séparément. | Inventaire des sources ci-dessus. |
| 42 | Inventaire des 35 vidéos examinées visuellement | Non applicable | Inventaire historique, pas de vidéos livrées dans ce challenge. | PDF, chapitre 42 ; aucune analyse nouvelle revendiquée. |
| 43 | Limites et reprise | Applicable | Conserver les limites de preuve ; ne pas transformer les analyses historiques incomplètes en faits vérifiés. | Sources/arbitrages et limites finales à vérifier. |
| 44 | Règle de compatibilité et arbitrage Anti-Vibecoding | Applicable | Priorité sécurité, accessibilité, intégrité des données puis esthétique ; résoudre les contradictions par le brief actuel. | Arbitrages explicites de cette matrice et gate à vérifier. |
| 45 | Apports des huit vidéos : décisions | Applicable | Motion courte, parcours simple, absence de faux chiffres et tests défensifs ; certifications, routage et marketing exclus. | CSS, captures, tests et notice de périmètre à vérifier. |
| 46 | Livraison et contrôle | Applicable | Distinguer implémenté, testé localement, déployé et testé physiquement ; livrer URL et pack complet. | Dossier de livraison et résultats natifs explicitement manquants à vérifier. |
| 47 | Inventaire des fichiers reçus | Non applicable | Empreintes de vidéos historiques non liées aux deux fichiers du challenge. | Inventaire SHA-256 propre à ce challenge ci-dessus. |
| 48 | Procédure de reprise | Non applicable | Procédure de nouvelle vidéo hors périmètre ; l’intégrité du PDF source est conservée via son empreinte. | Sources ci-dessus, aucune modification du référentiel original. |
| 49 | Mode d’emploi : une idée suffit | Applicable | Choisir les décisions réversibles sans intervention ordinaire ; déploiement explicitement autorisé et aucun coût ajouté. | Instruction utilisateur et décisions de construction à vérifier. |
| 50 | Pipeline exécutable A → Z | Applicable | Produit neuf, sources/tests/README/changelog/preuves ; branche/PR d’un projet existant non nécessaire ici. | Pack et validation de livraison à vérifier. |
| 51 | Contrôle éditorial anti-générique | Applicable | Chaque composant sert une tâche ; pas de faux KPI, avis, urgence ni imitation VEKAID. | Captures, compteurs dérivés et revue visuelle à vérifier. |
| 52 | Recette site commercial : Cosy Corner | Non applicable | Site commercial distinct ; ni son catalogue ni ses preuves ne sont utilisés. | Clause d’indépendance du brief. |
| 53 | VEKAID : état et arbitrages du 26 novembre | Non applicable | Historique app/briefing/PR VEKAID hors périmètre ; aucun accès à son dépôt requis. | Instruction explicite de ne pas modifier les projets existants. |
| 54 | Passation technique et reprise multi-agents | Applicable | Transmettre décisions, SHA, tests et limites de SENTINEL ; ne pas accéder aux passations privées VEKAID/Claude citées. | Présente mission bornée et dossier de passation à vérifier. |
| 55 | Référencement : 20 contrôles avant publication | Applicable | Titre, description, sémantique, HTTPS et liens ; référencement public/Search Console sans objet pour audience privée. | HTML et publication à vérifier ; noindex approprié, aucun classement prétendu. |
| 56 | Architecture : choisir la navigation selon le parcours | Applicable | Destinations cyber visibles, retour, focus et cibles tactiles ; pas de dépendance aux gestes. | Tests navigation/clavier et captures à vérifier. |
| 57 | Psychologie UX : quinze principes, sans manipulation | Applicable | Choix sûrs, actions visibles, confirmation de suppression, backup et métriques honnêtes. | `dist/model.js` lu : risque lié non supprimable, actif retiré sans perte des risques/incidents ; confirmation UI à vérifier. |
| 58 | Recette concrète : Cosy Corner V6 et VEKAID | Non applicable | Résultats historiques sur d’autres produits non transférables à SENTINEL. | Les preuves du challenge doivent être générées sur ses propres fichiers. |
| 59 | Contrat universel : qualité de livraison et publication | Applicable | Profil PWA locale, tests du SHA exact, mesures honnêtes et diffusion sans exposition de données privées. | SHA, preuves et URL à vérifier ; aucune mesure terrain inventée. |
| 60 | AI Native Engineering | Applicable | Objectif et critères avant délégation, mission de bout en bout ; pas de Mission Queue intégrée au produit. | `CHALLENGE.md`, tâche documentaire bornée et validation finale à vérifier. |
| 61 | Sélection des agents | Non applicable | Pas de Smart Agent Router ni registre ECHO +12 dans SENTINEL ; le produit n’exécute pas d’agents. | Périmètre sans IA intégrée. La délégation de construction relève du chapitre 40. |
| 62 | Quotas et ressources | Applicable | Outils inclus uniquement et état durable ; aucun Quota Manager applicatif puisque pas d’appel IA dans la PWA. | Aucune dépendance API/clé payante prévue ; journal final des outils à vérifier. |
| 63 | Bugs et fonctionnalités | Applicable | Tout échec trouvé doit être reproduit, corrigé puis retesté ; pas de bug déclaré clos sans preuve. | Historique de corrections et tests de non-régression à vérifier. |
| 64 | Passation Claude–Codex | Non applicable | La passation inter-candidats violerait l’indépendance ; dossier SENTINEL autonome livré au propriétaire. | Clause Fairness et instruction de ne pas consulter Claude. |
| 65 | Benchmark des agents | Applicable | Évaluer ce candidat avec la grille du challenge et ses preuves ; comparaison A/B non réalisée. | Auto-évaluation à vérifier ; résultats du concurrent inconnus, aucune parité revendiquée. |
| 66 | Supervision et preuves | Applicable | Rattacher tests et livraison au code exact, journal sans secret, aucun gate rouge contourné. | SHA et logs réels à vérifier. |
| 67 | Création de valeur et compétences | Applicable | Expliquer architecture, choix et reproduction dans le README ; ne pas prétendre certifier les compétences du propriétaire. | README et scripts de test à vérifier ; pas de Skill Tracker requis. |
| 68 | Security Hooks | Non applicable | Pas d’exécution d’outils agents ni de shell distant dans l’app ; les imports sont validés au titre des chapitres 28/35. | Architecture PWA locale sans dispatcher ni actions externes. |
| 69 | Permissions et délégation | Non applicable | Pas de RBAC ni d’identité applicative déléguée. L’audience d’hébergement reste une protection séparée. | Périmètre sans multi-tenant ni comptes applicatifs. |
| 70 | Injections de prompts | Applicable | Documents externes traités comme données, imports incapables de déclencher des outils ; pas de LLM intégré. | Revue de construction et tests de texte malveillant à vérifier ; aucun filtre LLM revendiqué. |
| 71 | Orchestration parallèle | Applicable | Responsabilités sur fichiers distincts, coordination avant livraison ; pas d’orchestrateur runtime ajouté. | Délégation de cette matrice sur fichier unique ; revue finale du coordinateur. |
| 72 | Capitalisation vidéo | Non applicable | Aucun explorateur vidéo ni corpus à ingérer ; seules les sources du challenge sont exploitées. | ZIP à deux fichiers et inventaire ci-dessus. |
| 73 | Architecture iOS native | Non applicable | PWA FR/EN demandée ; ni SwiftUI, signature, Xcode ni 16 langues/RTL. | `CHALLENGE.md` ; tests PWA distingués des tests natifs. |
| 74 | Animation et expérience | Applicable | Fond stable, navigation rapide, conservation du contenu, responsive et réduction du mouvement. | CSS/captures/tests à vérifier ; VoiceOver physique non démontré. |
| 75 | Synchronisation du référentiel | Applicable | Référence V6 hachée et 103 chapitres conservés dans la matrice ; aucun synchroniseur VEKAID ajouté. | SHA-256 ci-dessus et contrôle des numéros 1–103. |
| 76 | Performance : mesurer avant de modifier | Applicable | Mesurer poids et timings dans les conditions disponibles, distinguer laboratoire et terrain. | `evidence/PERFORMANCE.md` à vérifier : valeurs brutes, conditions, SHA ; aucun score Lighthouse sans exécution. |
| 77 | Ressources et chargement | Applicable | Modules légers, ressources locales, cache cohérent et absence de dépendances inutiles ; pas de hero photo à compresser. | `dist/sw.js`, `dist/manifest.webmanifest`, `evidence/PERFORMANCE.md` et `evidence/BROWSER-VALIDATION.md` à vérifier. |
| 78 | Réactivité et données | Applicable | Listes bornées, recherches et rendu réactifs, cache de l’app sans réponses privées ou jetons. | `dist/model.js` limite chaque collection à 1 000 ; pagination/rendu dans `app.js` et cache `sw.js` à vérifier. |
| 79 | Bases de données et infrastructure | Applicable | Atomicité et concurrence du stockage local ; EXPLAIN, SQL, pool et load balancer sans objet. | `dist/storage.js` lu : transaction et révision ; résultat réel conflit/rollback à vérifier dans `evidence/BROWSER-VALIDATION.md`. |
| 80 | Design et micro-interactions | Applicable | Cibles de 44 px, feedback court, chiffres tabulaires, reduced motion et information progressive. | CSS et captures/tests à vérifier ; pas de test utilisateur « cinq secondes » prétendu. |
| 81 | Publication iOS | Non applicable | Aucune distribution App Store, abonnement ni achat intégré ; icônes PWA évaluées séparément. | Périmètre PWA gratuit ; pas d’inscription développeur. |
| 82 | Gouvernance IA et budget | Applicable | Zéro dépense supplémentaire, outils autorisés inclus ; dispatcher et cooldown sans objet dans l’app sans IA. | Journal des outils/dépendances à vérifier ; facture/consommation détaillée inconnues si non exposées. |
| 83 | Exécution authentifiée et preuve | Non applicable | Aucun pont Windows, file SQLite d’agents ou shell distant ; ne pas intégrer le runtime VEKAID. | Architecture statique imposée par le périmètre retenu. |
| 84 | Connexion privée mobile | Non applicable | Aucun Tailscale, diagnostic Windows ou jeton de pont ; accessibilité mobile via l’hébergeur choisi. | Aucun canal distant ajouté au produit. |
| 85 | Validation commerciale et distribution | Non applicable | Challenge fonctionnel gratuit, pas lancement commercial ni étude de volonté de payer. | Aucune vente, traction ou revenu annoncé ; audience du brief conservée. |
| 86 | Ressources et réutilisation | Applicable | Sources exportables, composants propres et outils gratuits ; ne pas réutiliser le code VEKAID/concurrent. | Inventaire de dépendances et provenance des assets à vérifier. |
| 87 | Contrat de livraison et passation | Applicable | Tests/preuves/limites exacts ; priorité VEKAID, 16 langues et native remplacées par l’instruction actuelle. | Pack et rapport final à vérifier ; Windows/iPhone physique séparés et non démontrés. |
| 88 | État de référence et limites | Non applicable | État historique de PR VEKAID, sans preuve du produit SENTINEL. | PDF, chapitre 88 ; aucun résultat transféré. |
| 89 | Portée universelle et sélection des contrôles | Applicable | Sélection par profil PWA ; chaque chapitre classé et chaque exclusion motivée. | La présente matrice complète des 103 chapitres. |
| 90 | Démarrage et qualité perçue | Applicable | Premier affichage et retours immédiats, erreurs réelles, reduced motion ; aucun temps emprunté à une vidéo. | Mesures locales et états UI à vérifier. |
| 91 | Acquisition et validation commerciale | Non applicable | Pas de campagne, d’AppRaven, d’investissement ni de promesse commerciale dans cette livraison. | Périmètre du challenge, absence de données de conversion revendiquées. |
| 92 | Publication quotidienne et fraîcheur | Non applicable | Pas de veille ni de contenu récurrent ; données métier saisies localement et horodatage des sauvegardes. | Périmètre sans job planifié ni flux externe. |
| 93 | Contrat final et transmission | Applicable | Preuves, version, déploiement, tests indépendants et limites ; ne pas charger les systèmes privés VEKAID. | Dossier final à vérifier ; règles documentaires jamais présentées comme fonctionnalités. |
| 94 | Publication native et App Store | Non applicable | App web sans comptes, achats ni soumission Apple. | Exclusion native explicite du brief et du chapitre lui-même. |
| 95 | Navigation native | Applicable | Appliquer la partie PWA : focus, cibles, navigation ; TabView/SwiftUI hors périmètre. | Parcours clavier/mobile et état actif à vérifier. |
| 96 | Connecteurs MCP | Applicable | Inventorier les outils disponibles ; utiliser seulement ceux nécessaires à la construction/livraison, aucun nouveau connecteur dans l’app. | Découverte des outils de la session ; manifeste de l’app à vérifier. |
| 97 | Sécurité des applications | Applicable | Vérifier dépendances, intégrité et validation ; pas de SQL, appel IA, chemin Windows ni exécution serveur. | Analyse statique et inventaire à vérifier. |
| 98 | Authentification et conversion | Applicable | Pas de compte applicatif nécessaire, parcours local/offline ; OAuth/PKCE sans objet. | Parcours d’ouverture et test offline à vérifier ; contrôle d’hébergement distinct. |
| 99 | Qualité des sites web | Applicable | Branding propre, organisation, navigation, responsive, formulaires et accessibilité. | Captures et tests UI à vérifier. |
| 100 | Marketing organique | Non applicable | Aucune publication promotionnelle ni mesure d’audience demandée. | Aucun avis, utilisateur, revenu ou résultat marketing inventé. |
| 101 | Automatisation reproductible | Applicable | Scripts déterministes de validation et packaging limités au projet isolé. | Scripts, commandes et logs à vérifier ; aucune tâche de fond prétendue. |
| 102 | Architecture IA et évaluation | Applicable | Sources traçables, tests indépendants et grille explicite ; aucun RAG/LLM intégré ni juge IA comme seul contrôle sécurité. | Sources hachées, tests et auto-évaluation à vérifier. |
| 103 | Acquisition par contenu | Non applicable | Création promotionnelle hors périmètre ; livraison de captures réelles comme preuve, sans prétention de traction. | Cahier des charges et dossier de preuves à vérifier. |

## Limites transversales à conserver dans l’évaluation

Les contrôles d’accessibilité sur VoiceOver, Safari sur iPhone physique, installation PWA sur appareil, WebKit et Windows ne deviennent pas réussis par la présence de code compatible. Ils requièrent des preuves distinctes. L’émulation de largeur d’écran ne remplace pas un appareil réel. De même, une réussite de déploiement de la plateforme n’est pas un test utilisateur sur le téléphone.

L’analyse statique et un contrôle passif ne constituent ni un pentest ni une certification. Les métriques de laboratoire ne sont pas des Core Web Vitals terrain. Les résultats d’un autre projet et les déclarations d’un modèle ne peuvent pas remplacer des résultats exécutés sur SENTINEL.

Cette matrice ne prétend pas intégrer les composants VEKAID cités par le PDF (ECHO +12, Second Brain, Quota Manager, routeur d’agents, pont Windows). Ils sont exclus quand ils n’appartiennent pas au produit demandé. Les principes pertinents de ces chapitres sont conservés et les raisons d’exclusion restent visibles.

## Preuves ajoutées à la reprise 1.0.2

Les pièces ci-dessous complètent la matrice sans transformer les exigences ouvertes en résultats réussis.

| Domaine | Preuves |
| --- | --- |
| Fonctionnement, mobile, clavier, langues | [Recette Chromium](../evidence/BROWSER-VALIDATION.md), [35 mesures](../evidence/viewport-matrix-1.0.2.json) |
| Hors ligne | [Diagnostic et recette d'origine indisponible](../evidence/OFFLINE-1.0.2.md), [sortie brute](../evidence/origin-outage-1.0.2.json) |
| Sécurité et données | [Revue indépendante](../evidence/INDEPENDENT-REVIEW-1.0.2.md), [IndexedDB](../evidence/indexeddb-1.0.2.json), [contrôle passif](../evidence/passive-security-2026-11-29.json), [gate](../evidence/static-gate-1.0.2.json) |
| Performance | [Six observations](../evidence/timing-1.0.2.json), [synthèse](../evidence/PERFORMANCE.md) |
| Déploiement et barème | [État Pages](GITHUB-PAGES.md), [auto-évaluation sur 100](../evidence/ASSESSMENT.md) |
