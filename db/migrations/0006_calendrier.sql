ALTER TABLE "edition" ADD COLUMN "dates" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "edition" ADD COLUMN "lien_ceremonie" text;