CREATE TYPE "public"."etape_question" AS ENUM('propositions', 'vote');--> statement-breakpoint
CREATE TYPE "public"."type_question" AS ENUM('categorie', 'oeuvre', 'note', 'mot', 'choix', 'choix_multiple', 'membre', 'moment');--> statement-breakpoint
CREATE TYPE "public"."type_oeuvre" AS ENUM('artiste', 'son', 'album', 'film', 'serie', 'anime', 'jeu', 'livre', 'personnage', 'lien', 'libre');--> statement-breakpoint
CREATE TABLE "question" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"edition_id" uuid NOT NULL,
	"theme_id" uuid NOT NULL,
	"code" text NOT NULL,
	"titre" text NOT NULL,
	"aide" text,
	"type" "type_question" NOT NULL,
	"source" text,
	"etape" "etape_question" DEFAULT 'propositions' NOT NULL,
	"max_choix" integer DEFAULT 1 NOT NULL,
	"max_vote" integer DEFAULT 0 NOT NULL,
	"options" jsonb,
	"secrete" boolean DEFAULT false NOT NULL,
	"ordre" integer NOT NULL,
	CONSTRAINT "question_max_choix" CHECK ("question"."max_choix" between 1 and 10),
	CONSTRAINT "question_max_vote" CHECK ("question"."max_vote" between 0 and 5)
);
--> statement-breakpoint
CREATE TABLE "resultat" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question_id" uuid NOT NULL,
	"rang" integer NOT NULL,
	"ordre" integer NOT NULL,
	"candidat_cle" text,
	"libelle" text NOT NULL,
	"points" integer,
	"premiers" integer,
	"nb" integer
);
--> statement-breakpoint
CREATE TABLE "suggestion" (
	"question_id" uuid NOT NULL,
	"oeuvre_id" uuid NOT NULL,
	"ordre" integer NOT NULL,
	CONSTRAINT "suggestion_question_id_oeuvre_id_pk" PRIMARY KEY("question_id","oeuvre_id")
);
--> statement-breakpoint
CREATE TABLE "theme" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"edition_id" uuid NOT NULL,
	"nom" text NOT NULL,
	"ordre" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "oeuvre" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"cle" text NOT NULL,
	"type" "type_oeuvre" NOT NULL,
	"titre" text NOT NULL,
	"sous_titre" text,
	"annee" text,
	"source" text NOT NULL,
	"affiche_id" uuid,
	"url" text,
	"a_un_extrait" boolean DEFAULT false NOT NULL,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "question" ADD CONSTRAINT "question_edition_id_edition_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."edition"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question" ADD CONSTRAINT "question_theme_id_theme_id_fk" FOREIGN KEY ("theme_id") REFERENCES "public"."theme"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "resultat" ADD CONSTRAINT "resultat_question_id_question_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."question"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "suggestion" ADD CONSTRAINT "suggestion_question_id_question_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."question"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "suggestion" ADD CONSTRAINT "suggestion_oeuvre_id_oeuvre_id_fk" FOREIGN KEY ("oeuvre_id") REFERENCES "public"."oeuvre"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "theme" ADD CONSTRAINT "theme_edition_id_edition_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."edition"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "oeuvre" ADD CONSTRAINT "oeuvre_affiche_id_fichier_id_fk" FOREIGN KEY ("affiche_id") REFERENCES "public"."fichier"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "question_edition_code" ON "question" USING btree ("edition_id","code");--> statement-breakpoint
CREATE INDEX "question_theme" ON "question" USING btree ("theme_id");--> statement-breakpoint
CREATE INDEX "resultat_question" ON "resultat" USING btree ("question_id");--> statement-breakpoint
CREATE UNIQUE INDEX "resultat_question_ordre" ON "resultat" USING btree ("question_id","ordre");--> statement-breakpoint
CREATE UNIQUE INDEX "theme_edition_nom" ON "theme" USING btree ("edition_id","nom");--> statement-breakpoint
CREATE UNIQUE INDEX "oeuvre_cle_unique" ON "oeuvre" USING btree ("cle");--> statement-breakpoint
CREATE INDEX "oeuvre_type" ON "oeuvre" USING btree ("type");