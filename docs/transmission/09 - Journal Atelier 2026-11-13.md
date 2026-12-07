---
type: devlog
date: 2026-11-13
projet: TheGame
tags: [awema, atelier, pedagogie, tests]
---

# Atelier : sauvegarder et comprendre ses erreurs

## Demande et livraison
Reprise explicite du lot brouillons par leçon et feedback précis. Réalisé en local, code et apprentissages conservés dans le dépôt, copie Obsidian mise à jour. Voir [[08 - Atelier - Brouillons et diagnostics]]. Aucun commit/push/déploiement effectué.

## Changements
- Sauvegarde automatique dans une clé distincte de progression ; leçon/piste séparées, vide conservé et dernier emplacement restauré.
- Reset annulable et limité au brouillon courant, erreurs de stockage visibles et repli dans l'onglet.
- Même règle pour verdict et diagnostic : réussites et points à corriger, première cause dans le retour d'Awa.
- Attente de la première image avant vérification ; callbacks obsolètes invalidés ; ancienne animation arrêtée à la navigation.
- Erreurs de clic/clavier/animation affichées ; ajustements responsive mobile/tablette limités au parcours.

## Vérifications réelles
`node tools/check.mjs` GO ; **44/44 Playwright**, dont 17 tests Atelier ; **32 solutions séparées** exécutées. Captures 1440/768/390/320 conservées localement et dans les preuves du dossier Obsidian. Les premières hypothèses de test (38 solutions) et l'ergonomie tablette ont été corrigées à partir des observations.

## Enseignements
Une chaîne vide n'est pas une absence de brouillon. La progression et le contenu de l'éditeur n'ont pas la même durée de vie. Un callback asynchrone doit être invalidé lors d'un changement de contexte. Un test sans overflow ne prouve pas que l'éditeur est confortable : regarder les captures et tester sa largeur utile.

## Limites et prochaine action unique
Checks regex toujours structurels, stockage sans synchronisation cloud, bac d'exécution non isolé. La prochaine action est un parcours apprenant réel pour prioriser les checks structurels à remplacer par des tests de comportement. Déploiement non effectué.
