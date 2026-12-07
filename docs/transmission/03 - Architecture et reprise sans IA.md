# Architecture et reprise sans IA

Retour : [[00 - Accueil]].

## Carte du dépôt
`engine/` contient le front statique. `engine/games/` contient les jeux autonomes ; `engine/shared/` les services communs ; `backend/` le serveur HTTP/WebSocket ; `tests/` les smoke tests ; `tools/` les vérifications et le serveur de développement.

`engine/catalog.js` est la liste canonique. Le menu, le cache SW, l'Atelier et les classements en dérivent. Une entrée a notamment un identifiant, un chemin, un statut et éventuellement un barème. Les cibles de score doivent correspondre aux `GAME_TARGETS` du backend.

Les fichiers `engine/<ancien-jeu>.html` sont des redirections conservées. Ne pas les remplacer par des copies divergentes des jeux. Les scripts des jeux restent classiques : un module ES changerait le fonctionnement en `file://`.

## Reprendre sur une autre machine
Prérequis : Git, Node.js/npm, navigateur. Railway CLI et accès au compte ne sont nécessaires que pour déployer le backend.

```powershell
git clone https://github.com/codescooper/AwemA-Games.git
Set-Location AwemA-Games
Get-Content STATUS.md
git status --short
npm ci
node tools/check.mjs
npm run serve
```

Ouvrir `http://localhost:8780/index.html`. Pour Studio Sprites : `/games/sprites.html` ; pour l'Atelier : `/games/atelier.html`. Le serveur sert `engine/` comme racine, contrairement à GitHub Pages qui expose aussi le préfixe `/engine/`.

Arrêter le serveur avec Ctrl+C. Pour les tests navigateur, installer Chromium si nécessaire (`npx playwright install chromium`), puis `npm run smoke`. Cela nécessite un téléchargement initial ; les dépendances de développement ne font pas partie du runtime des jeux.

## Backend local isolé
```powershell
Set-Location backend
npm ci
$env:PORT = '8090'
$env:DATA_FILE = Join-Path $env:TEMP 'awega-test-board.json'
node index.js
```

Dans un autre terminal :
```powershell
Invoke-RestMethod http://localhost:8090/api/health
```

Ne jamais utiliser le volume de production pour un test de corruption ou de flood. Un serveur local n'est pas automatiquement utilisé par le front : lire `AWEMA.BACKEND_URL` dans `engine/shared/awema.js` avant tout essai réseau.

## Avant de modifier
Lire `AGENTS.md`, `STATUS.md` et la doc du domaine. Sur une branche de travail, changer un périmètre à la fois. Avant commit, exécuter `node tools/check.mjs` : GO est obligatoire, mais ne prouve ni la sécurité ni toute l'ergonomie. Ajouter des tests ciblés pour les parcours changés.

Modifier un fichier du shell impose de bumper `AWEMA.CACHE`. Le bump invalide le cache ; il ne suffit pas à construire une expérience de mise à jour claire pour l'utilisateur.

## Test et preuve
- Smoke : la page démarre sans exception JS ; ce n'est pas une preuve que toutes les interactions fonctionnent.
- Test fonctionnel : déplacer/redimensionner/exporter et mesurer le résultat.
- Test visuel : capture desktop/mobile et vérification des chevauchements.
- Test de données : sauvegarder, redémarrer, récupérer, vérifier qu'aucune donnée n'est écrasée.
- Test live : lecture de `/api/health` en priorité. Éviter toute écriture de joueur de test dans le vrai classement.

## Publication, à effectuer seulement sur décision explicite
Front : vérifier les changements, les tests puis pousser vers la branche publiée. Backend : dans `backend/`, exécuter `railway status` avant `railway up --ci` ; confirmer projet, service et environnement. Le chat rapporte `awema-games`, production, volume `/data`, mais il faut les relire avant chaque opération.

Après publication : contrôler URLs, version du cache, fichiers attendus, état du backend et erreurs. Ne pas annoncer un déploiement au seul motif qu'un commit existe.

## Récupération de données : principes
Sauvegarder les fichiers et arrêter les écritures avant une restauration. Examiner fichier principal, `.bak`, `.tmp` et journaux sans les écraser. Conserver les originaux pour diagnostic. Restaurer d'abord dans un environnement isolé, comparer les données, puis intervenir sur le serveur arrêté avec autorisation.

Pour supprimer `verif-prod-agent`, une suppression ciblée serait préférable à un vidage de tout le classement. L'approbation historique n'est pas une preuve de suppression. Ne pas exécuter le conseil historique « wipe board.json » : il détruirait aussi les vrais scores.
