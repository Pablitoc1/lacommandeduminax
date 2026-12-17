---
responsable: claude (dev-back)
statut: fini
dépend de: T-back-base-acces
branche: claude/project-thread-a3jjch
pr: https://github.com/kawnano/lacommandeduminax-archive/pull/11
---
# Comptes : passkey, mot de passe, sessions, réinitialisation (B2)

Fichiers : src/server/auth/, src/app/api/auth/

Fini quand : inscription ouverte, sans e-mail obligatoire ; l'organisateur peut générer un lien de réinitialisation.

## Fait (16/12)
Inscription ouverte (pseudo et mot de passe, ou passkey), connexion, sessions de 30 jours prolongées, limites contre les abus (5 inscriptions par heure et par adresse, attente croissante après 5 échecs, champ piège), profil, changement de mot de passe, passkeys (inscription, connexion, ajout, retrait), lien de réinitialisation par un organisateur, désactivation, rôles, script `compte:admin`. Relecture sécurité : voir `docs/securite/`.
