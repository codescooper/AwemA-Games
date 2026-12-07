# Production : risques et enseignements

Retour : [[00 - Accueil]]. Lecture du code : 13/11/2026 ; pas de nouveau déploiement.

## Ce qui a été ajouté
- `saveJsonAtomic` écrit un `.tmp`, copie le principal vers `.bak`, puis renomme le temporaire.
- `readJsonWithBak` tente principal puis backup ; `noWrite` suspend certaines écritures si le chargement est dégradé.
- `/api/score` refuse un uid vide ; limites actuelles : **300/min/IP global**, **30/min/IP score**. Le chiffre 120 encore présent dans l'ancien STATUS est périmé.
- Plafond de joueurs 50 000 et purge après 90 jours d'inactivité ; cela limite la croissance sans fournir une authentification.
- Exceptions/rejets non gérés journalisés ; flush sur SIGTERM/SIGINT.
- OG/Twitter/meta description et `og-cover.png` 1200×630 ; page `legal.html`.
- PostHog initialisé seulement après un choix analytics accepté, stocké dans `awema_gate_v1` ; aucune init en `file://` ou mode démo.

## Ce que ces protections ne prouvent pas
### Données
Le `.bak` est sur le même volume : perdre le volume perd aussi le backup. Ce n'est pas une sauvegarde hors site. Le code copie le principal sans vérifier qu'il est sain : après reprise sur `.bak`, une nouvelle sauvegarde peut recopier le principal corrompu sur le backup. Le protocole n'utilise pas de synchronisation disque explicite ; ne pas promettre « perte impossible ».

### Disponibilité
Écrire avec `writeFileSync` reste bloquant pour la boucle Node. Attraper une exception et continuer ne restaure pas forcément les invariants applicatifs. Une stratégie de redémarrage supervisé et une observation des erreurs restent à définir.

### Abus
Le rate-limit est en mémoire et par IP : redémarrage, proxys, réseaux partagés ou trafic distribué changent son efficacité. `x-forwarded-for` est lu : vérifier la confiance accordée aux en-têtes du proxy avant d'en tirer une identité d'origine. Les uid et scores solo sont déclaratifs ; cela ne rend pas le classement inviolable. Le PoW existant n'est pas devenu obligatoire sur `/api/score` dans ce lot.

### Consentement et mineurs
Le choix 13+ et une phrase sur l'accord parental ne suffisent pas à démontrer une conformité. Aucun avis juridique n'a été obtenu. Il faut déterminer les pays concernés, les traitements et les obligations applicables avant d'affirmer « en règle ».

Observation du code : « Refuser » écrit aussi `age:true`, sans vérification distincte. Après une acceptation, « revoir le choix » ouvre le bandeau mais ne stoppe pas immédiatement le SDK déjà chargé ; le handler de refus ne fait pas d'opt-out explicite. La révocation en cours de page doit être testée et corrigée. Les termes « anonyme » dans le bandeau sont à revoir pour un SDK utilisant des identifiants et `identify`.

Ces observations sont des **risques documentés**, pas des correctifs livrés aujourd'hui. Ne pas cocher la conformité comme acquise.

## Audit et preuves historiques
Conversation : 27/27 smoke, 17/17 scénarios consentement, 8/8 backend et garde noWrite ; scripts ponctuels dans un ancien scratchpad. Ils n'ont pas tous été ajoutés à la suite permanente. Les nombres d'agents et verdicts ne remplacent pas des tests reproductibles. Conserver leurs scénarios dans une future suite versionnée.

## File de travail restante
| Travail | État réel |
|---|---|
| Joueur de test au classement | Nettoyage approuvé, exécution non établie ; peut avoir expiré depuis, à vérifier sans écriture |
| Sables tactile / mise en avant | Changement approuvé, non réalisé dans ce chat |
| Retrait réel du consentement | À corriger et tester |
| Identité légale / politique mineurs | À qualifier, pas certifiée |
| Sauvegarde hors volume + essai de restauration | À mettre en place |
| Healthcheck Railway / alerte | Non configuré dans le `railway.json` local lu |
| MAJ PWA ergonomique, icônes raster | À traiter |
| Invitation ami / modération signalement / tests duels à deux humains | À vérifier puis planifier |

## Secret signalé
Un PAT GitHub stocké en clair dans le coffre a été signalé au cours du chat. Ne pas recopier sa valeur ni supposer qu'il est encore valide. Révocation/rotation à vérifier auprès du propriétaire ; une note effacée ne révoque pas un jeton.
