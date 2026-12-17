/** Outils communs aux tests qui utilisent une vraie base PostgreSQL. */
export const avecBase = Boolean(process.env.DATABASE_URL);
if (!avecBase && process.env.CI) throw new Error("DATABASE_URL est obligatoire en vérification automatique.");
