# Studio Sprites : manuel et concepts

Retour : [[00 - Accueil]]. Fichier : `engine/games/sprites.html`.

## Préparer une animation
1. Ouvrir le fichier HTML directement ou la borne locale, catégorie Outils.
2. Décrire précisément le personnage et choisir un mouvement (idle, course, saut, chute, attaque, etc.).
3. Télécharger son gabarit et copier son prompt. Fournir à l'IA la référence du personnage **et** le gabarit, de préférence dans un mode d'édition d'image.
4. Demander une planche propre, sans textes ni guides conservés. Garder un mouvement par fichier.
5. Importer la planche reçue. Contrôler le nombre réel de poses : il peut différer du nombre demandé.

### Comprendre le gabarit
Une case usuelle mesure 256 × 256 px. Le sol est près de y=236 (92 %), la tête de référence près de y=36 (14 %). Ces repères sont des intentions de génération, pas des garanties. La tête monte/descend dans une vraie course ; elle ne doit pas être verrouillée sur une seule hauteur pendant tout le mouvement.

Une planche de 12 cases fait 3072 × 256 px. Certains générateurs peuvent changer le ratio ou la résolution. Toujours mesurer la sortie, pas seulement faire confiance au prompt.

## Corriger le découpage
1. Passer en **Planche** pour voir l'image source en grand.
2. Régler colonnes/rangées, marges et espacements ; essayer Auto sans oublier qu'une erreur de détection reste possible.
3. Déplacer chaque cadre pour englober une seule pose ; tirer les poignées d'angle pour recadrer.
4. Éviter qu'un cadre prenne une main ou un effet appartenant au voisin.
5. Inspecter les avertissements, puis les vignettes et la boucle.

Un cadre personnalisé apparaît en pointillés. « Uniformes » réinitialise les cadres libres : exporter une copie de travail avant une remise à zéro importante. Le code doit être relu avant de supposer l'existence d'un annuler/rétablir ; ce chat ne l'a pas livré.

## Se déplacer sans altérer le personnage
- Glisser le fond déplace la vue ; glisser le contenu du sprite en mode Boucle déplace la pose.
- La molette zoome autour du curseur ; un double-clic recadre la vue.
- Glisser la croix ajuste le pivot ; ce n'est pas la même chose qu'un déplacement de pose.
- Les vignettes se réordonnent par glisser-déposer. Un clic inclut ou retire une case.

## Aligner les poses
Commencer par **Aligner auto**, puis vérifier à l'œil. Le code mesure une boîte englobante et un centroïde pondéré par l'alpha. Il place le bas du contenu sur le sol et son centre sur l'axe.

Exemple : une pose centrée x=115 et une autre x=141 peuvent être recentrées vers x=128. Cela corrige un décalage du dessin, mais peut aussi supprimer un mouvement voulu. Le bas d'une épée, une flamme ou une ombre peut tromper la mesure ; un pied levé et un saut ne doivent pas être ramenés arbitrairement au sol.

En mode Boucle, déplacer la pose courante ; les autres apparaissent en fantôme (opacité 13 % dans le code relu). Utiliser leur bassin, épaules et pieds comme repères. Les flèches décalent d'un pixel ; Maj accélère le déplacement. Séparer **erreur de positionnement** et **mouvement naturel**.

## Concepts techniques
| Terme | Rôle | Donnée |
|---|---|---|
| Cadre source | Zone prélevée dans l'image d'origine | `c.rects[index] = [x,y,w,h]` |
| Offset | Translation de cette pose dans sa case de sortie | `c.offs[index] = [dx,dy]` |
| Pivot | Point d'ancrage du personnage dans le jeu | `px`, `py` en pourcentages |
| Sélection | Cases et ordre de lecture | `c.sel` |
| Repack | Reconstruction d'une planche aux cases régulières | `repackClip(c)` |

`rectPad` centre les cadres de tailles différentes dans la case de sortie. Il ne restaure pas les pixels déjà coupés par un cadre source incorrect.

## Détourage
Une planche opaque peut être traitée « blanc vers transparent ». Un remplissage depuis les bords retire le blanc connecté au fond et préserve généralement les blancs enfermés (dents, reflets). Une zone blanche du costume reliée au fond peut néanmoins disparaître ; un fond gris ou texturé peut rester. Vérifier sur fonds clair et sombre.

## Exporter et intégrer
Exporter `<personnage>.sprites.js` (images encodées dans le fichier) et le manifeste `.anim.json`. Le code reconstruit chaque case et clippe son contenu : il empêche un débordement de sortie vers le voisin, mais peut **rogner** une pose trop grande. Un cadre source contenant deux personnages peut toujours exporter des morceaux parasites.

Le lecteur s'utilise avec `AWEMA.SPRITES.player(id)`, puis `set`, `update(dt)`, `draw`, `isDone`. Consulter l'exemple d'intégration généré par l'outil pour l'identifiant exact.

### Vérification manuelle avant livraison
Lire lentement chaque pose ; regarder le raccord dernière/première ; tester miroir, pivot et mode une fois ; vérifier les effets hors corps ; rejouer le JS exporté dans le jeu. Une belle preview n'est pas une preuve d'intégration réussie.

## Sauvegardes
Les réglages utilisent `localStorage` : origine `file://`, localhost et domaine public peuvent avoir des données distinctes. Le stockage peut être vidé ou saturé. Les images et prompts fournis dans le chat ne sont pas tous des fichiers locaux récupérables. Les anciennes captures et scripts de scratchpad ne doivent pas être considérés comme des livrables pérennes ; les exporter explicitement si encore disponibles.
