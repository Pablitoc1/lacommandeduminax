CREATE TABLE "figurine_perso" (
	"compte_id" uuid PRIMARY KEY NOT NULL,
	"apparence" jsonb NOT NULL,
	"version" text NOT NULL,
	"portrait_512" "bytea" NOT NULL,
	"portrait_256" "bytea" NOT NULL,
	"portrait_128" "bytea" NOT NULL,
	"modifie_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "figurine_perso" ADD CONSTRAINT "figurine_perso_compte_id_compte_id_fk" FOREIGN KEY ("compte_id") REFERENCES "public"."compte"("id") ON DELETE cascade ON UPDATE no action;