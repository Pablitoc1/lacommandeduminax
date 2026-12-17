ALTER TABLE "contrat" ADD COLUMN "jours" integer DEFAULT 7 NOT NULL;--> statement-breakpoint
ALTER TABLE "mission_contrat" ADD COLUMN "jours" integer DEFAULT 7 NOT NULL;--> statement-breakpoint
ALTER TABLE "mission_contrat" ADD CONSTRAINT "mission_jours" CHECK ("mission_contrat"."jours" between 1 and 30);