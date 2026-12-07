# Reprise arcade et audit premiers utilisateurs

Retour : [[00 - Accueil]]. Consolidation : **13 novembre 2026**.

## Périmètre et preuves
Cette note capitalise la conversation accessible, pas un historique exhaustif. Aucun jeu n'a été modifié, aucun déploiement ni commit n'a été effectué pour cette documentation.

- **Code et Git lus aujourd'hui** : HEAD `be08d91`, cache local `awema-v46`, modifications Atelier et documentation non commitées. Le travail existant est conservé.
- **Test exécuté aujourd'hui** : `node tools/check.mjs` termine avec GO (18 entrées catalogue, 10 notées, 11 live). Ce contrôle vérifie la cohérence des fichiers et registres, pas le plaisir de jeu ni la disponibilité du serveur.
- **Résultats historiques rapportés** : tests Playwright, simulations Petit Poteau, déploiements Pages/Railway et activation PoW. Ils n'ont pas été rejoués ici.
- **Inconnus aujourd'hui** : disponibilité du live, réception réelle des événements PostHog, fluidité à deux humains, restauration hors volume et conformité juridique.

## Demandes et évolution du produit
La plateforme a évolué d'un ensemble de jeux autonomes vers une borne : catalogue commun, profil local, classement général, Village social, contributions et tutoriel. Le tutoriel doit proposer deux voies par étape : comprendre et écrire le code (Coding), ou cadrer et vérifier une IA en réalisant une tâche (Vibecoding). Les nouveaux jeux doivent enrichir ce parcours avec des méthodes et pièges réellement observés.

Les demandes multijoueurs ont conduit à plusieurs modèles : présence temps réel au Village, duels synchrones et stratégie asynchrone Lignées. Ils ne possèdent pas tous le même niveau d'autorité serveur. Un score plafonné et un Indice recalculé ne prouvent pas que la performance déclarée est authentique.

## Petit Poteau : décision utilisateur à préserver
Le football maracana a fait l'objet de plusieurs retours : récupération trop facile par l'IA, passes interceptées et contrôle jugé injouable. Les itérations rapportées ajoutent contrôle direct, protection de possession, passes, commandes clavier/tactiles et vue de penalty dédiée.

**Lu dans le code aujourd'hui** : `CFG.FREEZE_MS = 10000`. Le gel de dix secondes du joueur dépossédé est une expérience explicitement demandée, pas un réglage définitivement validé. Le bandeau « Récupéré ! » a été retiré à la demande de l'utilisateur (commit `6f65400`). Ne pas supprimer ce réglage sur la seule recommandation d'un audit. Évaluer la fréquence des pertes, le changement de joueur et le ressenti sur une partie complète avant une nouvelle décision.

## Relire l'audit sans propager ses erreurs
L'ancien audit « premiers utilisateurs » signalait des attentes de duel sans adversaire, un outil développeur exposé et des réserves de jouabilité. Ce sont des pistes à vérifier dans la version effectivement testée, pas des défauts tous reproduits aujourd'hui.

Deux rectifications importantes :
- L'absence de consentement PostHog décrite dans un ancien bilan n'est plus l'état du code : `engine/shared/analytics.js` contient un bandeau et conditionne le démarrage au choix enregistré. Cela ne certifie ni le retrait effectif du consentement en cours de page ni la conformité ; voir [[04 - Production - Risques et enseignements]].
- Le PoW a été rapporté actif et testé historiquement. Ne pas demander de recréer sa configuration ni lire/copier sa clé pour documenter le projet. Une vérification future doit être non destructive.

Le verdict utile reste : distinguer **alpha accompagnée** et **ouverture publique large**. Des smoke tests verts ne suffisent pas à garantir une expérience mobile fluide, des duels robustes ou un service exploitable sans surveillance.

## Reprendre sans IA
1. Lire `AGENTS.md`, `STATUS.md` et [[03 - Architecture et reprise sans IA]]. Inspecter `git status --short` avant toute intervention.
2. Installer les dépendances de développement avec `npm install` si nécessaire. Lancer `node tools/check.mjs` : résultat attendu GO.
3. Lancer `npm run serve`, ouvrir l'URL affichée. Le serveur sert `engine/` : utiliser `/index.html` en local ; Pages utilise `/engine/index.html`.
4. Lancer `npx playwright test` pour les tests permanents. **Non exécuté dans cette consolidation** ; le détail du dernier lot Atelier est dans [[09 - Journal Atelier 2026-11-13]].
5. Tester à deux navigateurs distincts : appariement, commandes, déconnexion, retour au solo et cohérence du résultat. Puis vérifier au téléphone une partie complète et un parcours Atelier.
6. Pour un défaut, noter version, appareil, étapes exactes, résultat attendu/obtenu et capture. Ne pas remplacer ces preuves par un nombre d'agents ou un verdict automatique.

Un écran ancien après modification peut venir du service worker : comparer la version du catalogue et tester dans un profil de navigateur neuf avant de conclure à une erreur du code.

## Suite unique
Conserver la prochaine action de STATUS : **faire un parcours apprenant du lot Atelier local, puis prioriser les contrôles structurels à remplacer par des tests de comportement**. Les réserves de production et les essais Petit Poteau restent dans la file ; cette note ne les exécute pas.
