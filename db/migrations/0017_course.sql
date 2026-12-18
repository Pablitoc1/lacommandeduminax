CREATE TABLE "score_course" (
	"compte_id" uuid PRIMARY KEY NOT NULL,
	"magot" integer NOT NULL,
	"billets" integer NOT NULL,
	"duree" integer NOT NULL,
	"fait_le" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "score_course_positif" CHECK ("score_course"."magot" >= 0 and "score_course"."billets" >= 0 and "score_course"."duree" >= 0)
);
--> statement-breakpoint
ALTER TABLE "score_course" ADD CONSTRAINT "score_course_compte_id_compte_id_fk" FOREIGN KEY ("compte_id") REFERENCES "public"."compte"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "score_course_magot" ON "score_course" USING btree ("magot");