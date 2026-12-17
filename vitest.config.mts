import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // `server-only` refuse d'être importé hors du serveur Next.js : dans les tests, on le neutralise.
      "server-only": fileURLToPath(new URL("./node_modules/server-only/empty.js", import.meta.url)),
    },
  },
  test: {
    include: ["tests/unitaires/**/*.test.ts"],
    environment: "node",
    // Aucun appel aux catalogues externes pendant les tests (leurs tests simulent les réponses).
    env: { CATALOGUE_EXTERNE: "non" },
    // Les tests de la base partagent une même base PostgreSQL : un fichier à la fois.
    fileParallelism: false,
  },
});
