/**
 * Données de développement : la communauté et 5 comptes de test, sans mot de passe
 * (la connexion arrive avec B2). Rejouable sans doublon. Refusé en production.
 * Usage : npm run db:seed
 */
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { assurerCommunaute } from "./communaute";
import * as schema from "./schema";

const COMPTES = [
  { identifiant: "test-admin", nomAffiche: "Admin de test", adminSite: true },
  { identifiant: "test-orga", nomAffiche: "Orga de test", adminSite: false, role: "organisateur" as const },
  { identifiant: "test-ami-1", nomAffiche: "Ami 1", adminSite: false },
  { identifiant: "test-ami-2", nomAffiche: "Ami 2", adminSite: false },
  { identifiant: "test-ami-3", nomAffiche: "Ami 3", adminSite: false },
];

async function principal() {
  if (process.env.NOM_ENVIRONNEMENT === "production") throw new Error("db:seed est interdit en production.");
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL manquante : voir .env.exemple");
  const client = postgres(url, { max: 1, onnotice: () => {} });
  try {
    const base = drizzle(client, { schema });
    const groupeId = await assurerCommunaute(base);
    for (const { role, ...c } of COMPTES.map((x) => ({ role: "membre" as const, ...x }))) {
      const [ligne] = await base
        .insert(schema.compte)
        .values(c)
        .onConflictDoUpdate({ target: schema.compte.identifiant, set: { nomAffiche: c.nomAffiche } })
        .returning({ id: schema.compte.id });
      await base
        .insert(schema.membre)
        .values({ groupeId, compteId: ligne.id, role: c.adminSite ? "proprietaire" : role })
        .onConflictDoNothing();
    }
    console.log(`Communauté et ${COMPTES.length} comptes de test prêts.`);
  } finally {
    await client.end();
  }
}

principal().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
