# L'ambiance des awards : deux pistes

Choix du PO, le 16/12/2026 : **la piste 1, la cloche**. Elle est branchée dans le site (`src/styles/awards.css`, `src/components/awards/Cloche.tsx`). La piste 2 reste ici pour mémoire.

Construites sur le comptoir : mêmes composants, mêmes espacements, même police. Une piste ne change que les couleurs et un objet.

1. **La cloche** (`piste-1.html`) : ce qu'on propose et ce qu'on vote passe sous une cloche de service. La cérémonie la soulève.
2. **La jungle pousse** (`piste-2.html`) : une plante grandit à chaque réponse. La cérémonie ouvre un rideau de feuilles.

Chaque page montre proposer, voter et la cérémonie. Toucher une ligne, valider, puis avancer la cérémonie (clic, espace ou flèche).

- `python3 construire.py` assemble les pages.
- `node objets/calculer.mjs final [nom]` calcule les objets 3D (macOS).
- Les pochettes sont des dessins d'exemple, et « Huitième album » un faux titre pour remplir les 8 places.
