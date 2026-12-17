/**
 * La simulation ne doit jamais servir en production : les vraies données arrivent avec B2 à B4.
 * Sur un serveur de mise en ligne, toute lecture ou action encore simulée s'arrête net.
 */
export function exigerSimulationAutorisee(): void {
  const env = process.env.NOM_ENVIRONNEMENT;
  if (process.env.NODE_ENV === "production" || env === "production" || env === "preproduction") {
    throw new Error("Données simulées interdites en production.");
  }
}
