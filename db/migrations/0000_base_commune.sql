CREATE TYPE "public"."origine_edition" AS ENUM('site', 'archive');--> statement-breakpoint
CREATE TYPE "public"."phase_edition" AS ENUM('preparation', 'propositions', 'nominations', 'vote', 'ceremonie', 'publiee');--> statement-breakpoint
CREATE TYPE "public"."role_membre" AS ENUM('proprietaire', 'organisateur', 'membre');--> statement-breakpoint
CREATE TYPE "public"."type_fichier" AS ENUM('image', 'video');--> statement-breakpoint
CREATE TABLE "edition" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"groupe_id" uuid NOT NULL,
	"nom" text NOT NULL,
	"numero" integer NOT NULL,
	"annee" integer NOT NULL,
	"origine" "origine_edition" DEFAULT 'site' NOT NULL,
	"phase" "phase_edition" DEFAULT 'preparation' NOT NULL,
	"empreinte_cle" text,
	CONSTRAINT "edition_numero_positif" CHECK ("edition"."numero" > 0)
);
--> statement-breakpoint
CREATE TABLE "compte" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"identifiant" text NOT NULL,
	"nom_affiche" text NOT NULL,
	"mot_de_passe_hash" text,
	"photo_id" uuid,
	"admin_site" boolean DEFAULT false NOT NULL,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	"desactive_le" timestamp with time zone,
	CONSTRAINT "compte_identifiant_format" CHECK ("compte"."identifiant" ~ '^[a-z0-9][a-z0-9_-]{1,29}$'),
	CONSTRAINT "compte_nom_affiche_longueur" CHECK (char_length("compte"."nom_affiche") between 1 and 40)
);
--> statement-breakpoint
CREATE TABLE "defi_passkey" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"defi" text NOT NULL,
	"compte_id" uuid,
	"expire_le" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "fichier" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"proprietaire_id" uuid,
	"type" "type_fichier" NOT NULL,
	"mime" text NOT NULL,
	"chemin" text NOT NULL,
	"taille" integer NOT NULL,
	"largeur" integer,
	"hauteur" integer,
	"pret" boolean DEFAULT true NOT NULL,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fichier_taille_positive" CHECK ("fichier"."taille" >= 0)
);
--> statement-breakpoint
CREATE TABLE "groupe" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"nom" text NOT NULL,
	"communaute" boolean DEFAULT false NOT NULL,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "membre" (
	"groupe_id" uuid NOT NULL,
	"compte_id" uuid NOT NULL,
	"role" "role_membre" DEFAULT 'membre' NOT NULL,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "membre_groupe_id_compte_id_pk" PRIMARY KEY("groupe_id","compte_id")
);
--> statement-breakpoint
CREATE TABLE "passkey" (
	"id" text PRIMARY KEY NOT NULL,
	"compte_id" uuid NOT NULL,
	"cle_publique" "bytea" NOT NULL,
	"compteur" integer DEFAULT 0 NOT NULL,
	"transports" text[],
	"nom" text NOT NULL,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL,
	"utilisee_le" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "reinitialisation" (
	"id" text PRIMARY KEY NOT NULL,
	"compte_id" uuid NOT NULL,
	"cree_par_id" uuid,
	"expire_le" timestamp with time zone NOT NULL,
	"utilise_le" timestamp with time zone,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY NOT NULL,
	"compte_id" uuid NOT NULL,
	"expire_le" timestamp with time zone NOT NULL,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "edition" ADD CONSTRAINT "edition_groupe_id_groupe_id_fk" FOREIGN KEY ("groupe_id") REFERENCES "public"."groupe"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "compte" ADD CONSTRAINT "compte_photo_id_fichier_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."fichier"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "defi_passkey" ADD CONSTRAINT "defi_passkey_compte_id_compte_id_fk" FOREIGN KEY ("compte_id") REFERENCES "public"."compte"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fichier" ADD CONSTRAINT "fichier_proprietaire_id_compte_id_fk" FOREIGN KEY ("proprietaire_id") REFERENCES "public"."compte"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "membre" ADD CONSTRAINT "membre_groupe_id_groupe_id_fk" FOREIGN KEY ("groupe_id") REFERENCES "public"."groupe"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "membre" ADD CONSTRAINT "membre_compte_id_compte_id_fk" FOREIGN KEY ("compte_id") REFERENCES "public"."compte"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "passkey" ADD CONSTRAINT "passkey_compte_id_compte_id_fk" FOREIGN KEY ("compte_id") REFERENCES "public"."compte"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reinitialisation" ADD CONSTRAINT "reinitialisation_compte_id_compte_id_fk" FOREIGN KEY ("compte_id") REFERENCES "public"."compte"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reinitialisation" ADD CONSTRAINT "reinitialisation_cree_par_id_compte_id_fk" FOREIGN KEY ("cree_par_id") REFERENCES "public"."compte"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_compte_id_compte_id_fk" FOREIGN KEY ("compte_id") REFERENCES "public"."compte"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "edition_groupe_numero" ON "edition" USING btree ("groupe_id","numero");--> statement-breakpoint
CREATE UNIQUE INDEX "compte_identifiant_unique" ON "compte" USING btree ("identifiant");--> statement-breakpoint
CREATE UNIQUE INDEX "fichier_chemin_unique" ON "fichier" USING btree ("chemin");--> statement-breakpoint
CREATE UNIQUE INDEX "groupe_une_seule_communaute" ON "groupe" USING btree ("communaute") WHERE "groupe"."communaute";--> statement-breakpoint
CREATE INDEX "membre_compte" ON "membre" USING btree ("compte_id");--> statement-breakpoint
CREATE INDEX "passkey_compte" ON "passkey" USING btree ("compte_id");--> statement-breakpoint
CREATE INDEX "reinitialisation_compte" ON "reinitialisation" USING btree ("compte_id");--> statement-breakpoint
CREATE INDEX "session_compte" ON "session" USING btree ("compte_id");