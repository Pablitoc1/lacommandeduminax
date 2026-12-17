-- Le PO, 17/12 : plus de contrats de départ. Ceux déjà dans la pile sont retirés, leurs contrats ouverts annulés
-- (leur preuve n'est plus liée : le ménage des fichiers l'efface).
UPDATE "contrat" SET "etat" = 'annule', "resolu_le" = now(), "preuve_fichier_id" = NULL
WHERE "etat" IN ('propose', 'en_cours', 'preuve', 'vote')
  AND "mission_id" IN (SELECT "id" FROM "mission_contrat" WHERE "code" IS NOT NULL);--> statement-breakpoint
UPDATE "mission_contrat" SET "retiree_le" = now() WHERE "code" IS NOT NULL AND "retiree_le" IS NULL;
