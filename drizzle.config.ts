import { defineConfig } from "drizzle-kit";

// L'adresse de la base vient de l'environnement, jamais du code.
const url = process.env.DATABASE_URL;
if (!url) {
  throw new Error("DATABASE_URL manquante : voir .env.exemple");
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema",
  out: "./db/migrations",
  dbCredentials: { url },
  strict: true,
  verbose: true,
});
