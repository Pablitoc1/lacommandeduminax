#!/bin/bash
# Lancé une seule fois par PostgreSQL, à la création de la base (dossier vide).
# Crée deux bases séparées (préproduction et production) et, pour chacune, deux rôles :
#   minax_migrations_<env> : propriétaire de la base, applique les migrations (structure) ;
#   minax_app_<env>        : utilisé par le site, lit et écrit les données, ne change pas la structure.
# Les mots de passe viennent de secrets/postgres.env (générés sur le serveur par preparer.sh).
set -euo pipefail

for env in preprod production; do
  var_migr="MDP_MIGRATIONS_${env^^}"
  var_app="MDP_APP_${env^^}"
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname postgres \
    -v base="minax_${env}" -v migr="minax_migrations_${env}" -v app="minax_app_${env}" \
    -v mdp_migr="${!var_migr:?$var_migr manquant}" -v mdp_app="${!var_app:?$var_app manquant}" <<'SQL'
CREATE ROLE :"migr" LOGIN PASSWORD :'mdp_migr';
CREATE ROLE :"app" LOGIN PASSWORD :'mdp_app';
CREATE DATABASE :"base" OWNER :"migr";
-- Personne d'autre ne peut se connecter à cette base (ni l'autre environnement).
REVOKE ALL ON DATABASE :"base" FROM PUBLIC;
GRANT CONNECT, TEMPORARY ON DATABASE :"base" TO :"app";
SQL
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "minax_${env}" \
    -v migr="minax_migrations_${env}" -v app="minax_app_${env}" <<'SQL'
-- Le schéma public appartient au rôle des migrations ; le site peut l'utiliser sans rien y créer.
ALTER SCHEMA public OWNER TO :"migr";
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO :"app";
-- Chaque table ou séquence créée par les migrations est lisible et modifiable par le site.
-- Les migrations peuvent retirer des droits table par table (par exemple sur les compteurs secrets).
ALTER DEFAULT PRIVILEGES FOR ROLE :"migr" IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO :"app";
ALTER DEFAULT PRIVILEGES FOR ROLE :"migr" IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO :"app";
ALTER DEFAULT PRIVILEGES FOR ROLE :"migr" IN SCHEMA public
  GRANT EXECUTE ON FUNCTIONS TO :"app";
SQL
done
echo "Bases minax_preprod et minax_production prêtes."
