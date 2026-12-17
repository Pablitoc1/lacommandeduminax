CREATE TYPE "public"."genre_carte" AS ENUM('bande', 'oeuvre', 'mot');--> statement-breakpoint
CREATE TABLE "carte_tierlist" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tierlist_id" uuid NOT NULL,
	"ordre" integer NOT NULL,
	"genre" "genre_carte" NOT NULL,
	"titre" text NOT NULL,
	"sous_titre" text,
	"figurine" text,
	"oeuvre_id" uuid,
	CONSTRAINT "carte_tierlist_titre_longueur" CHECK (char_length("carte_tierlist"."titre") between 1 and 140)
);
--> statement-breakpoint
CREATE TABLE "classement_tierlist" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tierlist_id" uuid NOT NULL,
	"compte_id" uuid NOT NULL,
	"places" jsonb NOT NULL,
	"aveugle" boolean DEFAULT false NOT NULL,
	"maj_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "tierlist" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"titre" text NOT NULL,
	"lignes" jsonb NOT NULL,
	"auteur_id" uuid,
	"retiree_le" timestamp with time zone,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "tierlist_titre_longueur" CHECK (char_length("tierlist"."titre") between 1 and 80)
);
--> statement-breakpoint
ALTER TABLE "carte_tierlist" ADD CONSTRAINT "carte_tierlist_tierlist_id_tierlist_id_fk" FOREIGN KEY ("tierlist_id") REFERENCES "public"."tierlist"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "carte_tierlist" ADD CONSTRAINT "carte_tierlist_oeuvre_id_oeuvre_id_fk" FOREIGN KEY ("oeuvre_id") REFERENCES "public"."oeuvre"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "classement_tierlist" ADD CONSTRAINT "classement_tierlist_tierlist_id_tierlist_id_fk" FOREIGN KEY ("tierlist_id") REFERENCES "public"."tierlist"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "classement_tierlist" ADD CONSTRAINT "classement_tierlist_compte_id_compte_id_fk" FOREIGN KEY ("compte_id") REFERENCES "public"."compte"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "tierlist" ADD CONSTRAINT "tierlist_auteur_id_compte_id_fk" FOREIGN KEY ("auteur_id") REFERENCES "public"."compte"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "carte_tierlist_ordre" ON "carte_tierlist" USING btree ("tierlist_id","ordre");--> statement-breakpoint
CREATE UNIQUE INDEX "classement_tierlist_unique" ON "classement_tierlist" USING btree ("tierlist_id","compte_id");--> statement-breakpoint
CREATE INDEX "classement_tierlist_compte" ON "classement_tierlist" USING btree ("compte_id");--> statement-breakpoint
CREATE INDEX "tierlist_recentes" ON "tierlist" USING btree ("cree_le") WHERE "tierlist"."retiree_le" is null;--> statement-breakpoint
CREATE INDEX "tierlist_auteur" ON "tierlist" USING btree ("auteur_id");