# Historique et décisions

Retour : [[00 - Accueil]].

## Intention initiale
Construire un plateformer africain autour d'un héros dessiné, avec poing de feu, puis créer les outils réutilisables pour les jeux suivants. Le premier besoin n'était pas encore un niveau jouable : c'était la chaîne **T-pose → prompts → planches → boucles calibrées → export pour le jeu**. Le plateformer lui-même n'a pas été construit dans ce chat.

## Livraisons successives
| Commit | Demande / problème | Réponse réalisée |
|---|---|---|
| `3cc73b7` | Générer les mouvements puis vérifier les boucles | Studio Sprites, 16 mouvements, prompts FR/EN, import, grille, lecture, pivot, export JS autonome et manifeste JSON |
| `992c3a6` | L'IA positionne mal les poses | Gabarit PNG numéroté, sol à 92 %, tête à 14 %, axe central ; détourage du fond blanc ; chargement des images avant export |
| `aa42180` | Micro-décalages et interface trop petite | Auto-align, offsets par image, grande scène et panneaux flottants, réordonnancement des vignettes, repack à l'export |
| `e695ddd` | Portions inaccessibles au zoom | Pan, molette centrée curseur, recadrage de la vue, mode Planche en grand |
| `0fb4da4` | Cadres uniformes coupant des poses irrégulières | Cadres libres déplaçables et redimensionnables ; fantômes des autres images pendant le repositionnement |
| `4710bd3` | Préparer le partage public | OG/Twitter/description, image sociale, page légale, consentement, sauvegarde atomique et rate-limit backend |
| `be08d91` | Consigner la mise en ligne | Note STATUS du déploiement Pages/Railway |

Les caches passent de v39 à v45. Consulter `git show <commit>` pour examiner chaque modification réelle.

## Contribution de la communauté
**@tikpimru**, pendant le live TikTok, recommande d'afficher les autres poses en opacité réduite pendant l'ajustement. Cette proposition devient le mode fantôme d'alignement. C'est une contribution d'usage, pas une preuve que l'alignement automatique est toujours correct.

## Décisions structurantes conservées
- HTML/Canvas et JS classiques, zéro dépendance runtime pour les jeux ; double-clic local possible.
- Un catalogue unique dans `engine/catalog.js` ; ne pas maintenir des listes de jeux divergentes.
- La prévisualisation utilise le même lecteur et la même planche reconstruite que l'export.
- Le contenu IA est une matière à vérifier et retoucher, pas un résultat fiable au pixel.
- Le visuel de référence et le gabarit sont joints à chaque génération ; un mouvement par planche.
- Marque publique fournie : **AwemA Gaming (AweGa)** ; contact : **codescooper@gmail.com**.
- Âge 13+ choisi par l'agent et implémenté ; ce choix reste à revoir, il ne constitue pas une qualification juridique.

## Échecs devenus des apprentissages
1. Expliquer « recharge deux fois » a aidé à contourner le cache, mais ne remplace pas une interface de mise à jour PWA.
2. Une grille régulière ne suit pas les espacements irréguliers d'une planche IA : il faut distinguer cadre source et case de sortie.
3. Le premier pan ne fonctionnait pas si la boîte de case occupait tout l'écran. Le hit-test du déplacement d'image a été restreint à son contenu estimé.
4. Un drop externe sur la pellicule pouvait être lu comme l'index zéro ; un type MIME interne distingue les réordonnancements légitimes.
5. Un canvas n'a pas les mêmes propriétés qu'une image HTML ; les gardes `complete`/`naturalWidth` doivent tolérer les deux.
6. Les images ne sont pas toujours chargées après un reload : exporter seulement après leur chargement.
7. Des appels Obsidian ont échoué quand l'API locale était fermée ; les fichiers locaux permettent une reprise sans service réseau.
8. Une insertion par titre Obsidian a échoué ; un ajout en fin de note a conservé l'information, mais a accumulé des statuts devenus contradictoires. Ce dossier sert de synthèse datée sans effacer l'historique.

## Limites de l'audit historique
Le chat rapporte une revue de 68 constats et de nombreux agents. Des doublons et des niveaux de gravité discutables sont visibles : aperçu social et jouabilité mobile ne sont pas des blocages de sécurité universels. « Aucun constat réfuté » n'est pas une certification. Les changements et leurs tests comptent davantage que le nombre d'agents.

## Autres projets évoqués
AWEMA-OS, Ivoire-Fitness, AfricanVoices, AfroCodeurs, Afotra, BEJ-AppDeGestion, GrandVision, odd-website, Code-Scooper et Reseau ont été évoqués lors d'un inventaire Obsidian. La fraîcheur des notes n'a pas été comparée aux HEAD de leurs dépôts. **Ne pas conclure qu'ils sont à jour.** Les alertes sur clés exposées ou administration non protégée restent des signalements historiques à vérifier dans chaque projet, sans exporter de secret ici.
