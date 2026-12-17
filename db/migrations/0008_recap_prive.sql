CREATE TABLE "recap_prive" (
	"edition_id" uuid NOT NULL,
	"compte_id" uuid NOT NULL,
	"contenu_chiffre" "bytea" NOT NULL,
	CONSTRAINT "recap_prive_edition_id_compte_id_pk" PRIMARY KEY("edition_id","compte_id")
);
--> statement-breakpoint
ALTER TABLE "recap_prive" ADD CONSTRAINT "recap_prive_edition_id_edition_id_fk" FOREIGN KEY ("edition_id") REFERENCES "public"."edition"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "recap_prive" ADD CONSTRAINT "recap_prive_compte_id_compte_id_fk" FOREIGN KEY ("compte_id") REFERENCES "public"."compte"("id") ON DELETE cascade ON UPDATE no action;