---
responsable: claude (mise-en-ligne)
statut: fini
dépend de: T-infra-production
branche: claude/project-thread-sjbir6
---
# Bouton « Mise en production » sur le Mac du PO

Demande du PO (18/12) : « au lieu de devoir à chaque fois lancer quelque chose dans le terminal », un bouton qui fait toute la mise en production. Choix du PO : sur le Mac (la clé de production reste sur le Mac, rien n'est confié à GitHub).

Fichiers : `deploy/mac/` (app AppleScript, `bouton.sh`, fenêtres de phrase secrète et de confirmation, icône, installation), `deploy/production.sh` (confirmation par fenêtre quand `MINAX_CONFIRMER` est donné), `deploy/MISE-EN-PRODUCTION.md`.

Fini quand : une installation en une ligne, puis un clic dans le Dock fait `git pull` + `production.sh`, avec la phrase secrète et la confirmation dans des fenêtres, et une fenêtre de fin « C'est en ligne » ou l'erreur (avec les lignes « attention » de l'import).

État : écrit et testé ici avec des faux `ssh`, `osascript`, `git` et `curl` (en ligne, annulé à la confirmation, phrase annulée, phrase refusée, erreur du serveur, site qui ne répond pas, `git pull` impossible, version déjà en ligne). La compilation de l'app (`osacompile`) et les fenêtres ne peuvent se vérifier que sur le Mac : à l'installation par le PO.
