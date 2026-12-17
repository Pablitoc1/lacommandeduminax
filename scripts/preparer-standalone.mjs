// Après `next build` : copie public/ et .next/static/ à côté du serveur autonome,
// pour que `npm run start` (node .next/standalone/server.js) serve aussi ces fichiers.
import { cpSync, existsSync } from "node:fs";

const cible = ".next/standalone";
if (!existsSync(cible)) {
  console.error("Pas de .next/standalone : vérifier output: \"standalone\" dans next.config.ts");
  process.exit(1);
}
if (existsSync("public")) cpSync("public", `${cible}/public`, { recursive: true });
cpSync(".next/static", `${cible}/.next/static`, { recursive: true });
console.log("Serveur autonome prêt dans .next/standalone");
