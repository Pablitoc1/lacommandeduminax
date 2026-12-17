CREATE TABLE "nomme" (
	"question_id" uuid NOT NULL,
	"candidat_cle" text NOT NULL,
	"nb_propositions" integer NOT NULL,
	"ordre" integer NOT NULL,
	CONSTRAINT "nomme_question_id_candidat_cle_pk" PRIMARY KEY("question_id","candidat_cle")
);
--> statement-breakpoint
CREATE TABLE "proposition" (
	"question_id" uuid NOT NULL,
	"compte_id" uuid NOT NULL,
	"candidat_cle" text NOT NULL,
	"ordre" integer NOT NULL,
	CONSTRAINT "proposition_question_id_compte_id_candidat_cle_pk" PRIMARY KEY("question_id","compte_id","candidat_cle")
);
--> statement-breakpoint
CREATE TABLE "reponse_secrete" (
	"cle" text PRIMARY KEY NOT NULL,
	"question_id" uuid NOT NULL,
	"valeur_chiffree" "bytea" NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reponse_signee" (
	"question_id" uuid NOT NULL,
	"compte_id" uuid NOT NULL,
	"valeur" jsonb NOT NULL,
	CONSTRAINT "reponse_signee_question_id_compte_id_pk" PRIMARY KEY("question_id","compte_id")
);
--> statement-breakpoint
ALTER TABLE "resultat" ADD COLUMN "total" integer;--> statement-breakpoint
ALTER TABLE "nomme" ADD CONSTRAINT "nomme_question_id_question_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."question"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposition" ADD CONSTRAINT "proposition_question_id_question_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."question"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "proposition" ADD CONSTRAINT "proposition_compte_id_compte_id_fk" FOREIGN KEY ("compte_id") REFERENCES "public"."compte"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reponse_secrete" ADD CONSTRAINT "reponse_secrete_question_id_question_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."question"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reponse_signee" ADD CONSTRAINT "reponse_signee_question_id_question_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."question"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reponse_signee" ADD CONSTRAINT "reponse_signee_compte_id_compte_id_fk" FOREIGN KEY ("compte_id") REFERENCES "public"."compte"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "proposition_compte" ON "proposition" USING btree ("compte_id");--> statement-breakpoint
CREATE INDEX "reponse_secrete_question" ON "reponse_secrete" USING btree ("question_id");--> statement-breakpoint
CREATE INDEX "reponse_signee_compte" ON "reponse_signee" USING btree ("compte_id");