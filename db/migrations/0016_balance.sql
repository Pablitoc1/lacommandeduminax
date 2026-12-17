CREATE TABLE "carte_balance" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"gauche" text NOT NULL,
	"droite" text NOT NULL,
	"auteur_id" uuid,
	"cree_le" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "carte_balance" ADD CONSTRAINT "carte_balance_auteur_id_compte_id_fk" FOREIGN KEY ("auteur_id") REFERENCES "public"."compte"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "carte_balance_cree_le" ON "carte_balance" USING btree ("cree_le");