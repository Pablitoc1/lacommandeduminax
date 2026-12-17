CREATE TYPE "public"."etat_contrat" AS ENUM('propose', 'en_cours', 'preuve', 'vote', 'rempli', 'rate', 'annule');--> statement-breakpoint
CREATE TYPE "public"."sorte_contrat" AS ENUM('site', 'vraie_vie');--> statement-breakpoint
CREATE TABLE "contrat" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tueur_id" uuid NOT NULL,
	"cible_id" uuid NOT NULL,
	"mission_id" uuid,
	"texte" text NOT NULL,
	"sorte" "sorte_contrat" NOT NULL,
	"regle" jsonb,
	"etat" "etat_contrat" DEFAULT 'propose' NOT NULL,
	"remplace_id" uuid,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	"accepte_le" timestamp with time zone,
	"echeance" timestamp with time zone,
	"preuve_texte" text,
	"preuve_fichier_id" uuid,
	"preuve_le" timestamp with time zone,
	"vote_fin_le" timestamp with time zone,
	"aveu" boolean DEFAULT false NOT NULL,
	"resolu_le" timestamp with time zone,
	CONSTRAINT "contrat_pas_soi" CHECK ("contrat"."tueur_id" <> "contrat"."cible_id")
);
--> statement-breakpoint
CREATE TABLE "mission_contrat" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text,
	"texte" text NOT NULL,
	"sorte" "sorte_contrat" NOT NULL,
	"regle" jsonb,
	"auteur_id" uuid,
	"retiree_le" timestamp with time zone,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "mission_contrat_code_unique" UNIQUE("code"),
	CONSTRAINT "mission_texte_longueur" CHECK (char_length("mission_contrat"."texte") between 8 and 200),
	CONSTRAINT "mission_regle_site" CHECK (("mission_contrat"."sorte" = 'site') = ("mission_contrat"."regle" is not null))
);
--> statement-breakpoint
CREATE TABLE "vote_contrat" (
	"contrat_id" uuid NOT NULL,
	"compte_id" uuid NOT NULL,
	"valide" boolean NOT NULL,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "vote_contrat_contrat_id_compte_id_pk" PRIMARY KEY("contrat_id","compte_id")
);
--> statement-breakpoint
ALTER TABLE "contrat" ADD CONSTRAINT "contrat_tueur_id_compte_id_fk" FOREIGN KEY ("tueur_id") REFERENCES "public"."compte"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contrat" ADD CONSTRAINT "contrat_cible_id_compte_id_fk" FOREIGN KEY ("cible_id") REFERENCES "public"."compte"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contrat" ADD CONSTRAINT "contrat_mission_id_mission_contrat_id_fk" FOREIGN KEY ("mission_id") REFERENCES "public"."mission_contrat"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contrat" ADD CONSTRAINT "contrat_remplace_id_contrat_id_fk" FOREIGN KEY ("remplace_id") REFERENCES "public"."contrat"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contrat" ADD CONSTRAINT "contrat_preuve_fichier_id_fichier_id_fk" FOREIGN KEY ("preuve_fichier_id") REFERENCES "public"."fichier"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mission_contrat" ADD CONSTRAINT "mission_contrat_auteur_id_compte_id_fk" FOREIGN KEY ("auteur_id") REFERENCES "public"."compte"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vote_contrat" ADD CONSTRAINT "vote_contrat_contrat_id_contrat_id_fk" FOREIGN KEY ("contrat_id") REFERENCES "public"."contrat"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vote_contrat" ADD CONSTRAINT "vote_contrat_compte_id_compte_id_fk" FOREIGN KEY ("compte_id") REFERENCES "public"."compte"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "contrat_tueur" ON "contrat" USING btree ("tueur_id","cree_le");--> statement-breakpoint
CREATE UNIQUE INDEX "contrat_un_a_la_fois" ON "contrat" USING btree ("tueur_id") WHERE "contrat"."etat" in ('propose', 'en_cours', 'preuve', 'vote');--> statement-breakpoint
CREATE INDEX "contrat_cible" ON "contrat" USING btree ("cible_id","resolu_le");--> statement-breakpoint
CREATE INDEX "contrat_ouverts" ON "contrat" USING btree ("etat") WHERE "contrat"."etat" in ('en_cours', 'preuve', 'vote');