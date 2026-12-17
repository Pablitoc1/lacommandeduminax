/**
 * Données simulées ou vraie base ?
 * - un serveur construit pour la mise en ligne (NODE_ENV=production), la préproduction et la production :
 *   toujours la base ;
 * - `npm run dev` et les tests : la simulation, sauf `DONNEES=base`.
 * La simulation reste interdite en production (`simulation/garde.ts`).
 */
export function modeSimulation(): boolean {
  if (process.env.NODE_ENV === "production") return false;
  const env = process.env.NOM_ENVIRONNEMENT;
  if (env === "production" || env === "preproduction") return false;
  return process.env.DONNEES !== "base";
}
