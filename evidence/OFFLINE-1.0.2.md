# Diagnostic et preuve de fonctionnement pendant une panne d'origine

## Premier blocage

Pendant la session précédente, `sites-preview stop` a arrêté le service d'origine et le relais de prévisualisation. Le nouvel appel de rechargement a été rejeté au stade de l'observation avec « requested URL protocol not allowed » et la liste HTTP/HTTPS. L'observation d'une page d'erreur interne de Chrome est compatible avec ce message. Le schéma exact et la raison interne du navigateur n'ont pas été exposés. Cette tentative ne prouvait donc ni le succès ni la cause applicative de l'échec.

## Défaut applicatif reproduit

Une fixture a conservé le relais HTTP actif et refusé les ressources du site avec HTTP 503. Le worker antérieur a servi un GET vers la racine depuis son cache (200, contrôleur actif). Une navigation vers `/#assets` a néanmoins obtenu la page HTTP 503 de la fixture. Le worker comparait l'URL complète au lieu de reconnaître les navigations vers le chemin du shell. Le correctif distingue les navigations et normalise uniquement les chemins de la racine et d'index.html. Pour les autres ressources, la liste de chemins exacts reste en vigueur. Le nom du cache est propre au périmètre du site.

## Version 1.0.2

- Chromium 156 sur Linux, prévisualisation locale en sous-chemin `/sentinel-openai/`, analogue à un site de projet Pages.
- Première visite en ligne, worker actif et cache `sentinel-shell:/sentinel-openai/:1.0.2` observé.
- Panne d'origine maintenue. Sonde HTTP 503 et requête du shell issue d'une page hors du périmètre du worker du site également HTTP 503.
- Depuis le lien direct vers le registre des actifs, le shell et le registre réels s'affichent. Le rechargement du registre conserve l'actif déjà enregistré.
- Création, rechargement, modification et suppression d'un actif de recette pendant la panne. Après le dernier rechargement, l'actif initial est toujours présent et l'actif supprimé reste absent.
- Après remise en service de l'origine, les quatre registres restent disponibles et la sauvegarde a pu être exportée puis restaurée.

Ce résultat prouve une navigation, un rechargement et des écritures avec une origine indisponible. La connectivité du navigateur et le relais sont restés actifs. Une coupure réseau complète, le mode avion Safari iOS et l'installation sur un iPhone physique restent à valider. Aucun paramètre de sécurité réseau ou navigateur n'a été modifié.

Le rechargement direct a été rejoué après le dernier ajustement de l'indicateur de disponibilité. La sonde et le shell hors scope ont de nouveau répondu 503. L'onglet contrôlé a affiché le registre, l'actif existant et « Disponible hors ligne ». Le cache de la dernière révision avait été observé sous `sentinel-shell:/sentinel-openai/:1.0.2-r2`. Sortie brute dans origin-outage-1.0.2.json.
