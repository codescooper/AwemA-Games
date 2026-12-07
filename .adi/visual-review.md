# Critique visuelle

Évolution locale de l'Atelier, 13/11/2026. Captures Chromium relues : 1440, 768, 390 et 320 px. Les petites cases manquantes dans certains emojis de l'identité existante dépendent de la police système ; aucune nouvelle iconographie ajoutée dans ce lot.

| ID | Priorité | URL / viewport | Reproduction | Attendu / observé | Preuve et impact | Correction / retest |
|---|---|---|---|---|---|---|
| AT-1 | Navigation | Atelier / 390 px | Exercice b3 vibe, feedback | Débordement horizontal de l'en-tête existant | Test de scrollWidth en échec | En-tête compact, libellés redondants masqués ; retest 390 et 320 OK |
| AT-2 | Ergonomie | Atelier / 768 px | Afficher éditeur et canvas | Colonne éditeur comprimée à environ 90 px | Capture initiale inspectée malgré test sans overflow réussi | Une colonne sous 1100 px ; assertion largeur minimale et capture relue OK |
| AT-3 | Pédagogie | 1440/768/390/320 px | Afficher 1..4 au lieu de 1..5 | Critères 1..4 validés, critère 5 manquant lisible | `docs/qa/atelier-2026-11-13/` | Pas d'overlap incohérent constaté dans les captures finales |
