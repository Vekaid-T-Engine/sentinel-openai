# Mesures de performance

`static-gate-1.0.2.json` fournit le poids non compressé, le gzip calculé hors réseau et les SHA-256 par fichier. Le code et les pictogrammes sont servis localement, sans dépendance JavaScript d'exécution.

Trois premiers chargements sur de nouveaux périmètres de worker et trois rechargements, dans des iframes de 390 px, avec Chromium 156 sur Linux et des données locales de recette. Mesure de l'apparition du pied d'application, échantillonnée environ toutes les 25 ms. Les scopes sont différents mais l'origine et la base IndexedDB sont communes. Le premier chargement par scope utilise les ressources de prévisualisation. Aucun profil CPU ou réseau artificiel.

| Mesure | Premier chargement | Rechargement chaud |
| --- | ---: | ---: |
| Apparition du contenu, médiane | 54 ms | 54 ms |
| Événement de fin de chargement, médiane | 28 ms | 35 ms |

Les six échantillons et les valeurs Navigation Timing sont dans timing-1.0.2.json. Le poids de document rapporté par Chromium ne représente pas le poids de la PWA entière. Aucun score Lighthouse, LCP, INP, CLS ou résultat sur iPhone n'a été mesuré.
