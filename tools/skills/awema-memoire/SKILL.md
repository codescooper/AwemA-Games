---
name: awema-memoire
description: Documenter une session de travail en base de connaissances pédagogique et passation sans IA, avec livrables locaux et copie Obsidian. Utiliser pour capitaliser un chat ou préparer une reprise ailleurs, pas pour un simple point de statut.
---

# AWEMA Mémoire

Transformer la session accessible en documentation durable, lisible par un humain sans IA. Ne pas prétendre accéder aux messages ou artefacts absents.

## Exécuter
1. Lire AGENTS et STATUS du projet avant toute autre action projet. Lire l'historique Git et les fichiers réellement concernés. Ne pas modifier le produit pendant une tâche de documentation.
2. Trouver la destination locale et le coffre sans lire les notes de secrets. Préférer les connecteurs disponibles ; sinon utiliser le coffre local dont le chemin figure dans la configuration Obsidian. Respecter la structure existante. Une indisponibilité du coffre ne bloque pas les livrables locaux.
3. Lire les notes existantes avant écriture. Créer un dossier local `docs/transmission/` ou utiliser son équivalent existant. Garder les anciens journaux ; ajouter une synthèse datée et des liens plutôt que réécrire l'histoire.
4. Couvrir demandes, réalisations, décisions motivées, essais ratés, causes, apprentissages, architecture, procédures sans IA, critères de vérification, risques et suites. Donner commandes et résultats attendus, définir les termes et fournir des exemples concrets. Adapter le nombre de notes à la matière ; éviter un énorme journal illisible.
5. Marquer explicitement les preuves : code lu aujourd'hui, test exécuté aujourd'hui, résultat historique rapporté, approbation sans exécution, proposition et inconnu. Des contradictions de dates ou de conclusions doivent être signalées, pas masquées.
6. Conserver tous les nouveaux livrables dans le projet avant copie vers Obsidian. Ne jamais recopier de mots de passe, jetons, .env ou données confidentielles d'autres projets. Une alerte sécurité peut être conservée sans valeur secrète.
7. Copier uniquement les notes de cette tâche dans le dossier projet du coffre ; relire les copies, vérifier liens et égalité du contenu. Ajouter un lien à l'index et à la note projet sans dupliquer les blocs existants. Si le coffre n'est pas accessible, signaler la copie comme en attente.
8. Mettre STATUS à jour avec une seule prochaine action ; respecter les décisions verrouillées. Ne pas exécuter ni déployer les travaux décrits et ne pas faire de commit/push sans demande distincte.

## Contrôle final
Une personne doit pouvoir reprendre sur une autre machine : retrouver les fichiers, installer les dépendances, lancer les tests, comprendre une erreur et savoir quoi faire ensuite. Vérifier les commandes non destructives pertinentes, les liens locaux et les livrables. Indiquer les tests non exécutés. La synthèse finale donne les emplacements et l'invocation de cette commande, pas une nouvelle copie intégrale du dossier.
