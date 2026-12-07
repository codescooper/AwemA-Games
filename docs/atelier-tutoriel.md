# L'Atelier — tutoriel bi-piste (Coding / Vibecoding) & règle de croissance

`engine/games/atelier.html` est le tutoriel interactif d'AwemA : il apprend à **créer les jeux
de la plateforme**, en **deux pistes au choix** (basculables par onglet, à chaque étape) :

- **🧑‍💻 Coding** — pour qui veut **apprendre à coder** : on écrit le vrai JavaScript dans
  le bac à sable, on comprend le code et **les méthodes réelles** des jeux d'AwemA.
- **🪄 Vibecoding** — pour qui veut **avancer en dirigeant une IA de code** : on apprend à
  **bien gérer une IA** (spécifier, vérifier, corriger) et **les concepts EN FAISANT**.

Mono‑fichier, 100 % local/hors‑ligne, mentor « Awa », XP/badges, progression `localStorage`
(`awema_atelier_v1`, qui retient aussi la piste choisie). Aucune dépendance.

## Brouillons et retours ciblés (13 novembre 2026)

Le code saisi est conservé séparément de la progression dans `awema_atelier_drafts_v1` :

```json
{
  "version": 1,
  "current": { "id": "b3", "track": "vibe" },
  "lessons": { "b3": { "code": "print(1);", "vibe": "" } }
}
```

Un texte vide est un vrai brouillon, pas une absence de travail. `input`, l'indentation Tab,
le lancement, la solution et les changements de leçon/piste sauvegardent le code. Le retour
dans une leçon et le rechargement reprennent le brouillon ; une piste ne remplace pas l'autre.
La clé de progression et le crédit XP unique sont conservés sans migration destructive.

Réinitialiser demande confirmation si le code diffère du starter et ne remplace que la
leçon/piste courante. Si le stockage est bloqué ou saturé, les brouillons restent disponibles
dans l'onglet et un état de sauvegarde l'indique. Fermer/recharger cet onglet peut alors les
perdre ; ce repli n'est pas une sauvegarde disque. `file://`, localhost et le site public
ont des stockages distincts ; aucune synchronisation entre appareils n'est ajoutée.

Les `check(api)` retournent toujours un booléen. Ils utilisent `verify(api, ...règles)` :

```js
check: a => verify(a,
  [a.logs.includes("36"), "Le total 36 est affiché.",
   "Le total 36 manque. Vérifie le calcul et son affichage."])
```

Chaque règle contient la condition, le message de réussite et le message d'échec. `verify`
alimente `api.criteria` avec `{ok, message}` ; ces mêmes conditions donnent le verdict,
la liste des critères et la première correction suggérée par Awa. Il n'y a pas de second
diagnostic approximatif indépendant. Pour une animation, la validation attend la première
image ; un changement de leçon ou un nouveau lancement invalide la vérification précédente.
Les erreurs dans les callbacks d'animation, clic et clavier sont également affichées.

Ces retours décrivent les critères de l'exercice, pas une analyse complète de JavaScript.
Les anciens checks structurels par regex restent limités (commentaires, chaînes, solutions
équivalentes non reconnues). Ils ne sont pas transformés en analyse sémantique ni en outil
anti-triche par ce lot. Le code lancé via `new Function` n'est pas isolé de l'origine web.

### Vérification reproductible

```powershell
node tools/check.mjs
npx playwright test tests/atelier.spec.mjs --workers=2
npm run smoke
```

La suite versionnée couvre brouillons, reload, pistes, reset annulable, migration des XP,
stockage indisponible/corrompu, diagnostics partiels, première image, erreurs de callback,
navigation pendant validation, solutions du cours et usage local `file://`. Les captures
des trois tailles d'écran sont produites dans `test-results/`.

## Comment c'est construit
- `COURSE` = modules → leçons. **Chaque leçon** porte un `concept` commun + deux sous‑objets
  **parallèles** : `coding` et `vibecoding`. Champs communs : `mode` (`code|canvas|anim`, purement descriptif ; une leçon de simple lecture = sans `check`, le bouton « ✓ Compris » apparaît alors),
  `intro` (phrase d'Awa), `teach` (HTML), `starter`, `task`, `hint`, `solution`, `check(api)`.
  La piste `vibecoding` ajoute `missionType`, `examplePrompt`, `whatToVerify` (le « prompt »
  affiché devient une *mission de pilotage IA* + une check‑list « À vérifier »).
- `renderLesson()` lit `viewOf(l)` = la piste courante (`prog.track`, défaut `code`). **Migration
  douce** : si une leçon n'a pas de `vibecoding`, l'onglet retombe sur `coding` — rien ne casse.
- La **progression est unifiée par `lessonId`** : valider dans n'importe quelle piste marque ✅ et
  crédite l'XP **une seule fois** ; un liseré invite à essayer l'autre piste.
- `ATELIER_CASES` (en tête du `<script>`) = **registre déclaratif** des jeux déjà couverts
  (`{ gameId, keyMethod, lessons }`) → dette visible d'un coup d'œil.

## Le contrat du bac à sable (à respecter dans tout `starter`/`solution`)
Le code n'a accès **qu'à** : `print(...)`, `clear()`, `rand(a,b)`, `loop(fn(dt))`,
`onKey(fn(key))`, `onClick(fn(x,y))`, et les variables `ctx` (2D), `W=320`, `H=200`.
**Interdit** : DOM (`document`, `addEventListener`), `import`, `fetch`,
`requestAnimationFrame` brut (utiliser `loop`). `Math`/`JSON` sont disponibles.
`check(api)` reçoit `api = { logs:[], calls:Set, error, src, W, H, ctx, pix(x,y) }`.

> ⚠️ **Piège des `check` par regex sur `api.src`** : `api.src` = **tout** le contenu de
> l'éditeur, **commentaires et `print` inclus**. Ne mets jamais dans un `starter` un commentaire
> ou un texte qui contient le motif recherché par le `check` (ex. `state = "gather"`, `>>3`,
> `&7`, `break`, `document.`) : la regex matcherait la prose et fausserait la validation.
> Décris la consigne **sans** le token littéral.

## Règle de croissance — « nouveau jeu = nouvelle étude de cas »
Un nouveau jeu **n'est pas terminé** tant que son étude de cas bi‑piste n'est pas ajoutée à
l'Atelier (module `jeux`). Pour chaque nouveau jeu :

1. **Repérer LA méthode authentique enseignable** (`keyMethod`) dans le *vrai* code : boucle à
   `dt` borné, fonction pure, machine à états, structure de données, formule de stat bornée,
   autorité serveur… (jamais une version inventée).
2. **Réduire** en une démo n'utilisant **que** les primitives du bac à sable.
3. **Piste Coding** : `teach` (le « pourquoi » + la méthode) + `task` + un `check` **objectif**
   (sur `logs`/`calls`/`src`/`pix`), avec un `starter` à compléter (un TODO) et une `solution`.
4. **Piste Vibecoding** : la boucle **Spécifier → Prédire → Coller & Lancer → Vérifier → Itérer**,
   avec **1 à 3 PIÈGES IA RÉELS** du jeu (issus de la revue de code / cartographie, jamais
   inventés). Le `starter` = le code « écrit par l'IA » **volontairement bugué** ; le `check`
   valide la correction. Renseigne `missionType`, `examplePrompt`, `whatToVerify`.
5. **Inscrire** le jeu dans `ATELIER_CASES`.
6. **Bumper le cache** du service worker (`engine/sw.js` : `awema-vXX → vXX+1`) — sinon les
   visiteurs gardent l'ancienne version.

Un **gabarit copier‑coller** complet vit en commentaire en tête du `<script>` de
`engine/atelier.html` (là où on édite).

## Vérifications complémentaires sans navigateur
Les vérifications Node restent utiles, mais ne remplacent pas les tests navigateur ci-dessus :
1. **Syntaxe** : compiler le `<script>` inline (`new vm.Script(code)`).
2. **Structure** : extraire `COURSE`, vérifier que chaque leçon a `coding` + `vibecoding`
   (champs requis) et que chaque `check` rend un booléen sans jeter.
3. **Runtime** : reproduire le bac à sable (`new Function(...)` + un `ctx` mock) et, pour chaque
   leçon, exécuter la **solution** (→ `check` doit être **vrai**) et le **starter bugué**
   (→ `check` doit être **faux**). C'est ce qui prouve que chaque exercice est réel et que le
   `check` correspond bien à sa solution.

Conserver les régressions utiles dans la suite versionnée plutôt que dans un scratchpad jetable.
