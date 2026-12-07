# Atelier : chantier ouvert

> MàJ du 13/11/2026 : l'utilisateur a confirmé le lot brouillons et feedback ciblé. Il est désormais implémenté ; lire [[08 - Atelier - Brouillons et diagnostics]]. Le cadrage ci-dessous conserve le contexte antérieur. Les autres lots ne sont pas réalisés.

Retour : [[00 - Accueil]]. Source : `engine/games/atelier.html`, guide `docs/atelier-tutoriel.md`.

## Ce qui existe
Deux pistes : Coding (écrire) et Vibecoding (spécifier, prédire, exécuter, vérifier, itérer). Leçons dans `COURSE`, progression `awema_atelier_v1`, XP et badges, guide Awa, textarea et canvas 320×200. La progression est partagée par identifiant de leçon ; les deux pistes ne doivent pas créditer deux fois le même XP.

Primitives pédagogiques : `print`, `clear`, `rand`, `loop`, `onKey`, `onClick`, `ctx`, `W`, `H`. Les starters et solutions doivent s'y limiter. **Attention : `new Function` n'est pas une isolation de sécurité** ; le code peut accéder aux globals du navigateur. Ne pas encourager à exécuter du code inconnu sur l'origine de production en présentant cela comme un sandbox sécurisé.

## Demande et état
L'utilisateur a demandé d'améliorer le module. Quatre options ont été proposées : études de cas manquantes, feedback ciblé, confort éditeur, diplôme partageable. La conversation ne contient pas de choix final ni d'implémentation. Ne pas les présenter comme livrées.

## Diagnostic pédagogique
1. Le feedback est souvent binaire : « Pas encore validé ». Donner la condition réussie et la condition manquante aide à apprendre.
2. `renderLesson` remet le starter dans le textarea. Les brouillons ne sont pas conservés par leçon/piste.
3. Certains checks examinent `api.src` par regex : un commentaire contenant le motif attendu peut valider à tort.
4. La checklist de publication du projet final cite encore l'ajout manuel de cartes/listes/SHELL. La mettre en accord avec le catalogue unique.
5. Les études de cas ne couvrent pas tous les jeux livrés ; choisir un vrai mécanisme et un piège documenté, jamais inventer un défaut attribué à l'IA.

## Premier lot recommandé
Sauvegarder les brouillons avec une clé versionnée et deux dimensions : identifiant de leçon et piste. Sauvegarder avant navigation/changement de piste, restaurer sans écraser le travail. Réinitialiser doit être explicite et limité au brouillon courant. Le quota localStorage et son absence doivent laisser le cours utilisable.

Ajouter un feedback structuré aux checks : conditions observées, condition manquante, indice progressif. Favoriser les sorties et comportements plutôt que la simple présence d'un mot dans le code. Ne pas donner immédiatement toute la solution.

## Critères d'acceptation
- Écrire du code, changer de leçon puis revenir : le brouillon est conservé.
- Deux pistes ont des brouillons distincts, une progression et un crédit XP cohérents.
- Un exercice qui échoue indique une cause concrète sans révéler systématiquement la solution.
- Un commentaire contenant un motif recherché ne valide pas à lui seul une compétence.
- Les solutions de référence passent ; les starters volontairement faux échouent.
- Les essais lecture/clic/animation fonctionnent sur desktop et mobile sans masquage des commandes.
- `node tools/check.mjs` GO ; tests ciblés puis smoke ; bump cache si shell modifié.

## Autres lots, non engagés
Études de cas supplémentaires ; numéros de lignes et localisation fiable des erreurs ; diplôme partageable sans exposer de données personnelles. Les numéros de lignes issus de `new Function` nécessitent un test navigateur : ne pas inventer un numéro à partir du seul message d'erreur.
