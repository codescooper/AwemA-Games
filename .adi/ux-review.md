# Revue UX

## Scénarios prioritaires

2026-11-13 : saisir un brouillon, changer de leçon/piste, recharger, réinitialiser ou annuler ; comprendre un échec partiel sans ouvrir immédiatement la solution. Les mêmes règles doivent produire verdict et messages. Une indisponibilité localStorage ne doit pas empêcher d'apprendre.

## Architecture, navigation et wireframes

## Formulaires et états

## Mobile et clavier

## Hypothèses, tests utilisateurs et limites

## Défauts, preuves et retests

- Avant : renderLesson remet toujours starter ; code perdu au changement de vue.
- Avant : runPlay vérifie avant le premier rAF ; clear non observé dans les animations.
- Avant : sommaire ne stoppe pas l'ancien playground et callbacks clic/clavier avalent les erreurs.
- Correction locale : brouillons versionnés séparés, vérification différée invalidable, arrêt sur navigation et erreurs de callback visibles.
