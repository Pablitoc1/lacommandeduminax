CREATE TABLE "partie" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"jeu" text NOT NULL,
	"debut_le" timestamp with time zone NOT NULL,
	"fin_le" timestamp with time zone DEFAULT now() NOT NULL,
	"duree" integer NOT NULL,
	"reglages" jsonb,
	"resultat" jsonb,
	CONSTRAINT "partie_jeu_format" CHECK ("partie"."jeu" ~ '^[a-z0-9-]{1,30}$'),
	CONSTRAINT "partie_duree_positive" CHECK ("partie"."duree" >= 0)
);
--> statement-breakpoint
CREATE TABLE "partie_joueur" (
	"partie_id" uuid NOT NULL,
	"place" smallint NOT NULL,
	"compte_id" uuid,
	"nom" text NOT NULL,
	"figurine" text,
	"score" integer,
	"rang" smallint,
	"gagnant" boolean,
	CONSTRAINT "partie_joueur_partie_id_place_pk" PRIMARY KEY("partie_id","place")
);
--> statement-breakpoint
CREATE TABLE "temps_passe" (
	"compte_id" uuid NOT NULL,
	"jour" date NOT NULL,
	"zone" text NOT NULL,
	"secondes" integer NOT NULL,
	CONSTRAINT "temps_passe_compte_id_jour_zone_pk" PRIMARY KEY("compte_id","jour","zone"),
	CONSTRAINT "temps_passe_positif" CHECK ("temps_passe"."secondes" >= 0)
);
--> statement-breakpoint
ALTER TABLE "partie_joueur" ADD CONSTRAINT "partie_joueur_partie_id_partie_id_fk" FOREIGN KEY ("partie_id") REFERENCES "public"."partie"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "partie_joueur" ADD CONSTRAINT "partie_joueur_compte_id_compte_id_fk" FOREIGN KEY ("compte_id") REFERENCES "public"."compte"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "temps_passe" ADD CONSTRAINT "temps_passe_compte_id_compte_id_fk" FOREIGN KEY ("compte_id") REFERENCES "public"."compte"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "partie_jeu_fin" ON "partie" USING btree ("jeu","fin_le");--> statement-breakpoint
CREATE INDEX "partie_joueur_compte" ON "partie_joueur" USING btree ("compte_id");