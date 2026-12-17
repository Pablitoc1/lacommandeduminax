ALTER TABLE "fichier" ADD COLUMN "chemin_vignette" text;--> statement-breakpoint
ALTER TABLE "fichier" ADD COLUMN "echoue" boolean DEFAULT false NOT NULL;--> statement-breakpoint
CREATE INDEX "fichier_en_attente" ON "fichier" USING btree ("cree_le") WHERE "fichier"."pret" = false and "fichier"."echoue" = false;