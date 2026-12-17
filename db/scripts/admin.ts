/**
 * Donne le rôle d'administrateur du site à un compte existant (le PO, après son inscription).
 * Lancé par le PO sur le serveur, jamais par un assistant, juste après son inscription :
 *   npm run compte:admin -- <pseudo>          affiche le compte (date de création, connexion)
 *   npm run compte:admin -- <pseudo> --oui    le nomme administrateur, après vérification
 * (L'inscription est ouverte : vérifier que le compte affiché est bien le sien.)
 */
import { count, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { identifiantDepuisPseudo } from "../../src/server/auth/identifiant";
import { assurerCommunaute } from "../communaute";
import * as schema from "../schema";

async function principal() {
  const pseudo = process.argv[2];
  if (!pseudo) throw new Error("Usage : npm run compte:admin -- <pseudo>");
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL manquante.");
  const client = postgres(url, { max: 1, onnotice: () => {} });
  try {
    const base = drizzle(client, { schema });
    const identifiant = identifiantDepuisPseudo(pseudo);
    const [c] = await base
      .select({ id: schema.compte.id, creeLe: schema.compte.creeLe, h: schema.compte.motDePasseHash })
      .from(schema.compte)
      .where(eq(schema.compte.identifiant, identifiant));
    if (!c) throw new Error(`Aucun compte « ${identifiant} ». Inscris-toi d'abord sur le site.`);
    const [{ n }] = await base.select({ n: count() }).from(schema.passkey).where(eq(schema.passkey.compteId, c.id));
    console.log(`Compte « ${identifiant} » : créé le ${c.creeLe.toLocaleString("fr-FR", { timeZone: "Europe/Paris" })}, ` +
      `${c.h ? "avec" : "sans"} mot de passe, ${n} passkey(s).`);
    if (!process.argv.includes("--oui")) {
      console.log("Si c'est bien ton compte, relance avec --oui à la fin.");
      return;
    }
    await base.update(schema.compte).set({ adminSite: true }).where(eq(schema.compte.id, c.id));
    const groupeId = await assurerCommunaute(base);
    await base
      .insert(schema.membre)
      .values({ groupeId, compteId: c.id, role: "proprietaire" })
      .onConflictDoUpdate({ target: [schema.membre.groupeId, schema.membre.compteId], set: { role: "proprietaire" } });
    console.log(`« ${identifiant} » est administrateur du site.`);
  } finally {
    await client.end();
  }
}

principal().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
