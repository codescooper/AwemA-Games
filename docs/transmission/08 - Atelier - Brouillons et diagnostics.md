---
type: apprentissage
date: 2026-11-13
projet: TheGame
tags: [atelier, pedagogie, javascript, tests]
---

# Atelier : brouillons et diagnostics

Retour : [[00 - Accueil]]. Cette note décrit le lot demandé et réalisé après le cadrage [[05 - Atelier - Chantier ouvert]]. Aucun nouveau jeu ni nouveau cours n'est ajouté.

## Utiliser la version améliorée
Ouvrir `engine/games/atelier.html` localement. Écrire dans une leçon ; passer à une autre leçon ou à l'autre piste : le brouillon reste associé à sa leçon **et** à sa piste. Recharger reprend le dernier emplacement. Le texte vide est conservé lui aussi.

L'état sous l'éditeur distingue code de départ, brouillon enregistré et stockage indisponible. En cas d'indisponibilité, le brouillon n'est conservé que dans l'onglet ; fermer celui-ci peut le perdre. Aucune synchronisation cloud n'est introduite.

« Réinitialiser » ne touche que le code de la leçon/piste courante et demande confirmation avant remplacement. « Solution » remplace l'éditeur comme auparavant et enregistre cette version : ce n'est pas un historique de versions ni un annuler/rétablir.

## Comprendre un exercice qui échoue
Au lieu d'un verdict générique, les critères affichent leur état. Exemple : la boucle imprime 1 à 4 alors que la mission demande 1 à 5. Les critères 1 à 4 sont réussis ; seul le 5 manque. Le retour invite à vérifier la borne finale, sans exiger de lire toute la solution.

Autre exemple : une animation utilise `loop` et multiplie sa vitesse par `dt`, mais omet `clear`. Les deux premiers critères sont conservés ; seul l'effacement est à corriger. L'évaluation attend la première image pour observer les appels exécutés dans la boucle.

Une erreur de syntaxe ou d'exécution affiche le message JavaScript réel. Les erreurs dans les callbacks de clic, clavier et animation ne sont plus silencieuses. Cela ne fournit pas encore un numéro de ligne fiable ni une analyse syntaxique complète.

## Modèle de données
La progression existante reste dans `awema_atelier_v1`. Les brouillons sont séparés dans `awema_atelier_drafts_v1`, avec `version`, `current:{id,track}` et `lessons:{lessonId:{code,vibe}}`. Séparer les clés évite de réinitialiser XP/badges lors de l'ajout d'une fonctionnalité d'éditeur.

Le code teste `typeof draft === "string"`, pas simplement `if (draft)` : une chaîne vide est un travail valide. `try/catch` entoure lecture et écriture du stockage ; la copie en mémoire permet de continuer sans promettre une durabilité absente.

## Une seule source pour verdict et retour
`verify(api, ...rules)` reçoit des triplets `[condition, messageRéussi, messageÉchec]`. Il rend un booléen (contrat historique des checks) et remplit `api.criteria`. L'interface utilise ces critères, sans réinventer un diagnostic indépendant.

Les expressions régulières historiques sur `api.src` restent des contrôles structurels limités. Un commentaire ou une chaîne peut tromper certains critères ; une autre solution correcte peut ne pas correspondre à la forme attendue. Ce lot améliore le feedback sans prétendre construire un compilateur ou un correcteur sémantique.

## Éviter une validation sur la mauvaise leçon
Le démarrage d'une animation et sa validation sont séparés par un `requestAnimationFrame`. Pendant ce délai, l'utilisateur peut changer de vue ou relancer. Un jeton d'exécution (`runToken`) invalide les retours anciens. La navigation arrête aussi l'ancien playground ; ses callbacks ne doivent pas continuer derrière la nouvelle leçon.

## Reproduire les tests sans IA
Depuis le dépôt, avec Node et les dépendances déjà déclarées :

```powershell
npm ci
node tools/check.mjs
npx playwright test tests/atelier.spec.mjs --workers=2
npm run smoke
```

Si Chromium manque, son installation nécessite un téléchargement (`npx playwright install chromium`). Ne pas exécuter de code inconnu dans le cours : `new Function` n'est pas une isolation de sécurité.

Fichiers changés : `engine/games/atelier.html`, `engine/catalog.js` (cache v46), `tests/atelier.spec.mjs`, `docs/atelier-tutoriel.md`, mémoire ADI et suivi documentaire. Déploiement non effectué dans ce lot.

## Preuves
Résultat final au 13/11/2026 : **44/44 tests Playwright** (17 Atelier et 27 smoke), **32 solutions de référence** validées dans le navigateur, `node tools/check.mjs` GO. Le code vide, le stockage bloqué/corrompu, `file://`, le clavier et le reset annulable sont testés.

Les captures locales sont conservées sous `docs/qa/atelier-2026-11-13/` (1440, 768, 390, 320 px), avec une copie dans le sous-dossier `preuves` d'Obsidian. L'inspection a révélé une colonne éditeur trop étroite en tablette que le simple contrôle d'overflow ne voyait pas : une mise en page en une colonne et un test de largeur minimale ont été ajoutés.

Dans Obsidian : [[AwemA-Dev/Projets/TheGame/references/atelier-tutoriel|guide technique]] et [[AwemA-Dev/Projets/TheGame/references/atelier-qualite-2026-11-13|rapport qualité]]. Capture mobile :

![[atelier-feedback-390.png]]

Réserves et détail : `.adi/quality-report.md`. Aucun déploiement effectué. Safari/Firefox, appareil physique, lecteur d'écran et vrai zoom navigateur 200 % non testés ; le reflow 320 l'est. Les tests ne certifient ni toute l'accessibilité ni tous les programmes qu'un élève peut écrire.
