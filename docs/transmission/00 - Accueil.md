---
type: transmission
date: 2026-11-13
projet: TheGame
tags: [awema, thegame, transmission, apprentissage]
---

# TheGame : dossier de transmission

## Commencer ici
Ce dossier transforme la conversation « plateformer africain et outils » en documentation utilisable par une personne, sans IA ni historique de chat. Il couvre les demandes, les livraisons, les essais, les erreurs et les suites proposées. Il ne constitue pas une transcription verbatim.

Date de consolidation : **13 novembre 2026**. Les notes historiques portent parfois le 05/07 alors que des traces de déploiement indiquent le 09/07. Ces dates ne sont pas harmonisées artificiellement : les identifiants Git sont les repères fiables. La production actuelle n'a pas été recontrôlée pendant cette consolidation.

## Parcours de lecture
1. [[01 - Historique et decisions]] : pourquoi le projet a évolué et ce qui est réellement livré.
2. [[02 - Studio Sprites - Manuel et concepts]] : fabriquer, découper, aligner et exporter une animation.
3. [[03 - Architecture et reprise sans IA]] : ouvrir le code, tester, intervenir et déployer.
4. [[04 - Production - Risques et enseignements]] : lire les protections avec leurs limites.
5. [[05 - Atelier - Chantier ouvert]] : retrouver le cadrage pédagogique et les lots encore ouverts.
6. [[06 - Documenter une session]] : reproduire cette méthode dans un autre projet.
7. [[08 - Atelier - Brouillons et diagnostics]] : lot Atelier réalisé le 13/11/2026 après validation utilisateur.
8. [[09 - Journal Atelier 2026-11-13]] : journal du lot et résultats des tests réellement exécutés.
9. [[10 - Reprise arcade et audit utilisateurs 2026-11-13]] : rapprochement avec la conversation arcade, expérience Petit Poteau et limites de l'audit premiers utilisateurs.

## Sources et degré de confiance
- **Vérifié dans les fichiers le 13/11/2026** : HEAD `be08d91`, cache `awema-v45`, Studio Sprites avec cadres libres/fantômes, durcissement backend, consentement et page légale.
- **Rapporté dans la conversation** : tests historiques 27/27 smoke, 17/17 consentement, 8/8 backend, déploiements Pages/Railway. Ces chiffres ne signifient pas que ces tests viennent d'être rejoués.
- **Proposé ou approuvé sans preuve d'exécution** : nettoyage du joueur `verif-prod-agent`, retrait de Sables de la mise en avant mobile, nouveaux contenus/éditeur avancé/diplôme de l'Atelier.
- **Réalisé après la consolidation, le 13/11/2026** : brouillons par leçon/piste et feedback ciblé de l'Atelier ; cache local v46 (pas de déploiement). Voir [[08 - Atelier - Brouillons et diagnostics]].
- **Non établi** : conformité juridique complète, sûreté face à tout abus, disponibilité actuelle des services, mise à jour réelle de tous les autres dépôts.

## Où sont les livrables ?
Répertoire de travail : `C:\Users\BEJ technologie\Documents\AwemA\TheGame`.

| Livrable | Emplacement local |
|---|---|
| Outil d'animation | `engine/games/sprites.html` |
| Atelier pédagogique | `engine/games/atelier.html` |
| Serveur | `backend/index.js` |
| Consentement | `engine/shared/analytics.js` |
| Page légale et visuel social | `engine/legal.html`, `engine/og-cover.png` |
| Ce dossier | `docs/transmission/` |
| Commande Claude Code | `.claude/commands/awema-memoire.md` |
| Skill portable Codex | `tools/skills/awema-memoire/` |
| Modèle de note réutilisable | `docs/transmission/modele-session.md` |

Le coffre est `C:\Users\BEJ technologie\Documents\MonCoffre`. Copie de ce dossier : `AwemA-Dev/Projets/TheGame/`. Obsidian lit les fichiers Markdown directement, sans plugin obligatoire. Le dépôt reste la référence du code ; Obsidian relie les connaissances.

## Prochaine action unique
**Tester le lot Atelier sur un vrai parcours d'apprenant, puis corriger les contrôles structurels fragiles repérés.** Le lot brouillons et feedback a été demandé explicitement et implémenté ; voir [[08 - Atelier - Brouillons et diagnostics]]. Les anciens constats de cadrage restent datés, pas remplacés par une prétendue réalisation historique.

## Confidentialité
Aucun jeton, mot de passe ou fichier `.env` n'est recopié. Un jeton GitHub en clair a été signalé historiquement dans le coffre ; sa révocation n'a pas été vérifiée. Ne pas l'inclure dans une exportation publique du coffre.
