import { expect, test, type BrowserContext, type Page } from "@playwright/test";
import { adresseAuHasard, creerCompte, PAGES_CONNECTEES, PAGES_PUBLIQUES } from "./aide";

// Budgets de poids et de vitesse par page : le pourquoi est dans docs/qualite/budgets.md.
// Mesure d'une première visite (rien en cache), sur un écran de téléphone de 390 px.
// Les outils de mesure sont ceux de Chromium : ces tests ne tournent que dans le projet « ordinateur ».

/** Plafonds en Ko transférés (compressés) : un dépassement fait échouer la vérification. */
const PLAFOND = { total: 300, Script: 190, Stylesheet: 16, Font: 40, Image: 60 } as const;
/** Exceptions : l'accueil a droit à 400 Ko (la figurine 3D de la bande, chargée après l'affichage ; décision du chef de projet, 17/12) ; /jungles (l'affiche) et la Tierlist (têtes de la bande) à 340 Ko. Le logo et le modèle restent comptés. */
const PLAFOND_TOTAL_PAR_PAGE: Partial<Record<string, number>> = { "/": 400, "/jungles": 340, "/tierlist": 340, "/tierlist/creer": 340 };
/** Pages connectées : 310 Ko (17/12, le PO juge le plafond de 300 Ko à réévaluer ; elles étaient déjà à 300 Ko, la figurine de l'accueil en ajoute 3). */
const PLAFOND_TOTAL_CONNECTE = 310;
/** Exception : les pages de la Tierlist ont leurs propres feuilles (jeu, création, ajout de cartes), 20 Ko de styles au lieu de 16 (décision du chef de projet, 17/12). */
const PLAFOND_STYLES_PAR_PAGE: Partial<Record<string, number>> = { "/tierlist": 20, "/tierlist/creer": 20 };
/** Objectif à atteindre : signalé dans le rapport, sans bloquer. */
const OBJECTIF_TOTAL = 250;
/** Vitesse sur un téléphone moyen simulé : processeur 4 fois plus lent, 4G lente (1,6 Mb/s, 150 ms). */
const VITESSE = { lcp: 2500, cls: 0.1, blocage: 300 } as const;

test.skip(({ browserName }) => browserName !== "chromium", "mesures faites avec les outils de Chromium");
test.use({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  extraHTTPHeaders: { "x-forwarded-for": adresseAuHasard() },
});

type Mesure = { total: number; parType: Record<string, number>; plusGros: string[] };
type Vitesse = { fcp: number; lcp: number; cls: number; blocage: number };

const ko = (octets: number) => Math.round(octets / 1024);

async function mesurerPoids(context: BrowserContext, chemin: string): Promise<Mesure> {
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  const requetes = new Map<string, { url: string; type: string; octets?: number }>();
  cdp.on("Network.responseReceived", (e) => requetes.set(e.requestId, { url: e.response.url, type: e.type }));
  cdp.on("Network.loadingFinished", (e) => {
    const r = requetes.get(e.requestId);
    if (r) r.octets = e.encodedDataLength;
  });
  await page.goto(chemin);
  await page.waitForLoadState("networkidle");
  await page.close();

  const finies = [...requetes.values()].filter((r) => r.octets);
  const parType: Record<string, number> = {};
  for (const r of finies) parType[r.type] = (parType[r.type] ?? 0) + ko(r.octets!);
  const total = ko(finies.reduce((s, r) => s + r.octets!, 0));
  const plusGros = finies
    .sort((a, b) => b.octets! - a.octets!)
    .slice(0, 4)
    .map((r) => `${ko(r.octets!)} Ko ${new URL(r.url).pathname}`);
  return { total, parType, plusGros };
}

async function mesurerVitesse(page: Page, chemin: string): Promise<Vitesse> {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.addInitScript(() => {
    const m = { lcp: 0, cls: 0, blocage: 0 };
    (window as unknown as { __mesure: typeof m }).__mesure = m;
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (m.lcp = e.startTime))).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) =>
      l.getEntries().forEach((e) => {
        const decalage = e as PerformanceEntry & { value: number; hadRecentInput: boolean };
        if (!decalage.hadRecentInput) m.cls += decalage.value;
      }),
    ).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => (m.blocage += Math.max(0, e.duration - 50)))).observe({ type: "longtask", buffered: true });
  });
  await page.goto(chemin);
  await page.waitForLoadState("networkidle");
  const v = await page.evaluate(() => ({
    ...(window as unknown as { __mesure: { lcp: number; cls: number; blocage: number } }).__mesure,
    fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0,
  }));
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  return { fcp: Math.round(v.fcp), lcp: Math.round(v.lcp), cls: Number(v.cls.toFixed(3)), blocage: Math.round(v.blocage) };
}

function verifierPoids(chemin: string, m: Mesure, plafondTotal: number = PLAFOND.total) {
  const detail = Object.entries(m.parType)
    .map(([t, n]) => `${t} ${n}`)
    .join(", ");
  console.log(`[poids] ${chemin} : ${m.total} Ko (${detail}) ; plus gros : ${m.plusGros.join(" | ")}`);
  if (m.total > OBJECTIF_TOTAL) {
    test.info().annotations.push({ type: "objectif dépassé", description: `${chemin} : ${m.total} Ko pour un objectif de ${OBJECTIF_TOTAL} Ko` });
  }
  expect.soft(m.total, `${chemin} : poids total (Ko)`).toBeLessThanOrEqual(PLAFOND_TOTAL_PAR_PAGE[chemin] ?? plafondTotal);
  for (const type of ["Script", "Stylesheet", "Font", "Image"] as const) {
    const plafond = type === "Stylesheet" ? (PLAFOND_STYLES_PAR_PAGE[chemin] ?? PLAFOND[type]) : PLAFOND[type];
    expect.soft(m.parType[type] ?? 0, `${chemin} : ${type} (Ko)`).toBeLessThanOrEqual(plafond);
  }
}

test("poids des pages publiques au premier affichage", async ({ context }) => {
  for (const chemin of PAGES_PUBLIQUES) verifierPoids(chemin, await mesurerPoids(context, chemin));
});

test("poids des pages connectées au premier affichage", async ({ context, page }) => {
  await creerCompte(page, "poids");
  for (const chemin of PAGES_CONNECTEES) verifierPoids(chemin, await mesurerPoids(context, chemin), PLAFOND_TOTAL_CONNECTE);
});

test("vitesse des pages publiques sur un téléphone moyen", async ({ context }) => {
  for (const chemin of PAGES_PUBLIQUES) {
    const page = await context.newPage();
    const v = await mesurerVitesse(page, chemin);
    await page.close();
    console.log(`[vitesse] ${chemin} : premier affichage ${v.fcp} ms, plus grand élément ${v.lcp} ms, décalages ${v.cls}, blocage ${v.blocage} ms`);
    expect.soft(v.lcp, `${chemin} : plus grand élément affiché (ms)`).toBeLessThanOrEqual(VITESSE.lcp);
    expect.soft(v.cls, `${chemin} : décalages de mise en page`).toBeLessThanOrEqual(VITESSE.cls);
    expect.soft(v.blocage, `${chemin} : temps de blocage (ms)`).toBeLessThanOrEqual(VITESSE.blocage);
  }
});
