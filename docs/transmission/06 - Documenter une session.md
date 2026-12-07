# Documenter une session

Retour : [[00 - Accueil]]. Commande : **`$awema-memoire`** dans Codex ; **`/awema-memoire`** dans Claude Code pour ce dépôt.

## Finalité
Produire une transmission pédagogique qui reste utile à une personne sans IA : ce qui existe, pourquoi, comment le refaire, comment le vérifier, où reprendre. Ce n'est ni un simple résumé ni une promesse de mise à jour automatique.

## Utilisation
Dans Codex : `$awema-memoire Documente cette session dans le projet et Obsidian, avec procédures de reprise sans IA.` Le skill personnel est installé dans `~/.codex/skills/awema-memoire/`. Une nouvelle session ou un rafraîchissement des skills peut être nécessaire pour le voir.

Dans Claude Code : `/awema-memoire` utilise `.claude/commands/awema-memoire.md`. La copie portable Codex est `tools/skills/awema-memoire/`, à installer dans le dossier skills de la nouvelle machine. Aucun plugin Obsidian n'est requis si le coffre est accessible sur disque.

## Sans aucune IA
1. Lire STATUS et `git log`, noter le HEAD et l'état du worktree.
2. Copier le modèle `modele-session.md` vers une note datée au nom explicite.
3. Décrire l'objectif et les demandes, puis les résultats réellement vérifiables.
4. Pour chaque apprentissage : problème, cause, correction, procédure, test et limite.
5. Ajouter les chemins, commandes et résultats attendus ; signaler les opérations dangereuses.
6. Séparer livré, déployé, approuvé, proposé et non vérifié.
7. Garder les originaux dans le projet, copier vers Obsidian et relire les deux.
8. Ajouter un lien dans la note projet, puis mettre à jour une seule prochaine action dans STATUS.

## Règles de qualité
Ne pas copier de secrets. Ne pas changer les dates anciennes pour rendre l'historique artificiellement cohérent. Ne pas transformer un test historique en test courant, ni une approbation en action effectuée. Ne pas écraser les autres projets. Les liens Obsidian sont des chemins internes sans `.md`; les chemins de code restent relatifs au dépôt pour faciliter la migration.

## Vérifier la transmission
Une autre personne doit pouvoir : localiser les fichiers, lancer le projet, reproduire un parcours, comprendre les risques, distinguer les preuves et savoir quelle action faire ensuite. Tester les commandes non destructives ; pour le déploiement/restauration, documenter sans exécuter automatiquement.
