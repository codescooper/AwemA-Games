---
type: devlog
date: 2026-11-13
tags: [awema, thegame, documentation, transmission]
---

# Consolidation du chat TheGame

## Demande
Documenter tout le travail et les apprentissages du chat dans Obsidian, créer une commande dédiée et conserver les livrables dans le répertoire du projet. Le but est une reprise ailleurs, même sans IA.

## Réalisé aujourd'hui
Création du dossier `docs/transmission/` et de sa copie Obsidian `AwemA-Dev/Projets/TheGame/`. Historique des commits, procédures Studio Sprites, architecture, reprise sans IA, risques de production, chantier Atelier et méthode de capitalisation. Modèle de session inclus.

Commande créée : `$awema-memoire` dans Codex (skill personnel et copie portable projet) ; `/awema-memoire` dans Claude Code (commande projet). Installation sans ajout de dépendance runtime ni plugin Obsidian.

## Sources relues
STATUS, Git HEAD `be08d91`, backend/index.js, analytics.js, legal.html, fonctions du Studio Sprites, exécution de l'Atelier, configuration Playwright/Railway, notes existantes TheGame du coffre. La conversation sert de source historique, pas de preuve de disponibilité actuelle du live.

## Corrections de connaissance
L'âge 13+ n'est pas une validation juridique. Le retrait du consentement en cours de page reste à traiter. Un backup sur le même volume ne garantit pas contre toute perte. Continuer après une exception peut laisser un état incohérent. Le clipping empêche le débordement de sortie mais peut rogner le dessin. Le bac d'exercice fondé sur new Function n'est pas une isolation de sécurité.

Le nettoyage du joueur de test, Sables mobile et les nouvelles fonctions Atelier ne sont pas attestés comme réalisés. L'inventaire des autres projets n'est pas un audit de leurs dépôts.

## Périmètre
Aucune modification fonctionnelle, aucune suppression de données, aucun déploiement, aucun secret copié. Les résultats de tests de juillet sont conservés comme historiques. Voir [[00 - Accueil]] pour la navigation et [[05 - Atelier - Chantier ouvert]] pour la prochaine action unique.

## Vérifications de cette consolidation
- `node tools/check.mjs` : GO le 13/11/2026.
- Neuf fichiers Markdown locaux comparés par SHA-256 à leur copie Obsidian : identiques.
- Skill installé et copie portable contrôlés ; les liens internes du dossier sont vérifiés sur disque.
- Validateur officiel `quick_validate.py` tenté mais indisponible : dépendance Python `yaml` absente. Aucune installation imposée ; contrôle structurel simple effectué à la place, pas équivalent à une validation complète.
- Tests navigateur et production non rejoués : tâche documentaire, sans changement du code des jeux.
