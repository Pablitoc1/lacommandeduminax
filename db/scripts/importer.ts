/**
 * Importe tous les fichiers de `db/editions/` (lancé après les migrations, à chaque déploiement).
 * Usage : npm run db:importer
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { assurerCommunaute } from "../communaute";
import { formatEdition } from "../editions/format";
import { importerEdition } from "../importer";
import * as schema from "../schema";

/** Noms de la préproduction : « preprod » au déploiement (deploy/serveur/minax-deployer), « preproduction » dans le site (deploy/compose.yml). */
const PREPRODUCTION = ["preprod", "preproduction"];

async function principal() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL manquante : voir .env.exemple");
  const dossier = join(import.meta.dirname, "..", "editions");
  const fichiers = readdirSync(dossier).filter((f) => f.endsWith(".json")).sort();
  // Tout est vérifié avant d'écrire quoi que ce soit.
  const editions = fichiers.map((f) => {
    const r = formatEdition.safeParse(JSON.parse(readFileSync(join(dossier, f), "utf8")));
    if (!r.success) throw new Error(`${f} invalide : ${r.error.issues.map((i) => i.message).join(" ; ")}`);
    return r.data;
  });
  const client = postgres(url, { max: 1, onnotice: () => {} });
  try {
    const base = drizzle(client, { schema });
    const groupeId = await assurerCommunaute(base);
    for (const e of editions) {
      // En préproduction seulement, l'édition suit toujours le fichier, quitte à effacer les réponses de test.
      const r = await importerEdition(base, e, groupeId, { recommencerSiOuverte: PREPRODUCTION.includes(process.env.NOM_ENVIRONNEMENT ?? "") });
      console.log(`${r.edition} : ${r.questions} questions.`);
      r.avertissements.forEach((a) => console.log(`  attention : ${a}`));
    }
  } finally {
    await client.end();
  }
}

principal().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
