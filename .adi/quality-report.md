# Rapport qualité

## Périmètre, build, date et environnement

13/11/2026 : lot limité Atelier (brouillons et feedback), worktree local basé sur `be08d91`, cache v46. Windows, Node 24.16.0, Chromium Playwright, réseau externe coupé dans les tests. Pas de nouvelle dépendance ; `npm ci` restaure le lockfile existant. Ni commit ni déploiement.

| Gate | Statut | Preuves | Limites |
|---|---|---|---|
| Strategy | Non évalué | | |
| Creative | Non évalué | | |
| Experience | Contrôles locaux réussis | Brouillons, erreurs, critères, clavier, quatre viewports | Pas de test utilisateur ni lecteur d'écran réel |
| Release | Tests locaux réussis, publication non effectuée | check.mjs GO et 44/44 Playwright | Ne certifie pas la sécurité de l'exécution de code libre |

## Grille argumentée (25 / 25 / 20 / 10 / 10 / 10)

Non évaluée.

## Tests exécutés et résultats

- `node tools/check.mjs` : GO.
- `npx playwright test --reporter=line --workers=2` : **44/44**, dernier passage 29 s.
- 17 tests Atelier : brouillons leçon/piste, vide, reload, reset annulable, progression/XP, quota/stockage inaccessible, JSON corrompu, feedback partiel, première image, erreurs callbacks, navigation pendant validation, clavier, solution enregistrée, file:// et viewports.
- Vérification de **32 solutions séparées** dans le navigateur : elles passent toutes. Six pistes utilisent une démo sans solution séparée ; le test initial supposait à tort 38 solutions.
- Captures desktop 1440, tablette 768, mobile 390, reflow 320 ; pas de débordement horizontal, largeur minimale d'éditeur contrôlée. Inspection visuelle après les corrections tablette/mobile.
- Pixels canvas contrôlés par les checks de dessin dans l'exécution des solutions.

## Tests non exécutés

Safari/Firefox, appareil tactile physique, lecteur d'écran, audit axe et audit sécurité complet. Le reflow 320 est testé, pas un vrai zoom navigateur à 200 %. Aucune mesure de performance ni validation juridique. Le bac pédagogique `new Function` n'est pas isolé de l'origine.

## Blocages, corrections et retests

Deux échecs initiaux : attente incorrecte de 38 solutions (32 réelles) et overflow mobile. Une inspection visuelle a ensuite révélé une colonne éditeur trop étroite à 768 px malgré l'absence d'overflow ; correction responsive et test largeur minimale ajouté. Dernière suite complète verte après ces modifications.

## Décision de livraison et validations

Lot fonctionnel disponible localement et documenté. Pas de refonte graphique ni validation des gates globaux. Risque résiduel connu : checks structurels par regex sur api.src, qui ne prouvent pas la sémantique d'un programme. Aucune publication demandée dans ce tour.
