CREATE TYPE "public"."objet_defi" AS ENUM('inscription', 'connexion', 'ajout');--> statement-breakpoint
ALTER TABLE "defi_passkey" ADD COLUMN "objet" "objet_defi" NOT NULL;--> statement-breakpoint
ALTER TABLE "defi_passkey" ADD COLUMN "donnees" jsonb;--> statement-breakpoint
CREATE INDEX "defi_passkey_expire" ON "defi_passkey" USING btree ("expire_le");