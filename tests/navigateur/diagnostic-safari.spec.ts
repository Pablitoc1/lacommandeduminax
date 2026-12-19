import { test, type Page } from "@playwright/test";
import { adresseAuHasard, PAGES_PUBLIQUES } from "./aide";

// DIAGNOSTIC TEMPORAIRE (ne pas fusionner) : pourquoi les pages ne finissent pas de charger dans Safari.

test.use({ extraHTTPHeaders: { "x-forwarded-for": adresseAuHasard() } });
test.setTimeout(240_000);

async function mesurer(page: Page, etiquette: string) {
  const enCours = new Map<string, number>();
  page.on("request", (r) => enCours.set(r.url(), Date.now()));
  page.on("requestfinished", (r) => enCours.delete(r.url()));
  page.on("requestfailed", (r) => enCours.delete(r.url()));
  await page.addInitScript(() => {
    const w = window as unknown as Record<string, number>;
    w.__scene = 0;
    w.__src = 0;
    w.__ro = 0;
    w.__images = 0;
    new MutationObserver((m) => {
      for (const x of m) {
        if (x.attributeName === "data-scene") w.__scene++;
        else if (x.attributeName === "src" || x.attributeName === "srcset") w.__src++;
      }
    }).observe(document, { attributes: true, subtree: true, attributeFilter: ["data-scene", "src", "srcset"] });
  });
  for (const chemin of [...PAGES_PUBLIQUES, "/jungles", "/profil", "/historique", "/admin"]) {
    enCours.clear();
    const t0 = Date.now();
    let charge = -1;
    try {
      await page.goto(chemin, { timeout: 15_000 });
      charge = Date.now() - t0;
    } catch {
      /* noté plus bas */
    }
    const etat = await page
      .evaluate(async () => {
        const w = window as unknown as Record<string, number>;
        const images = [...document.images].filter((i) => !i.complete).map((i) => `${i.currentSrc || i.src} lazy=${i.loading}`);
        const debut = performance.now();
        let images_par_s = 0;
        await new Promise<void>((fin) => {
          const tour = () => {
            images_par_s++;
            if (performance.now() - debut < 1000) requestAnimationFrame(tour);
            else fin();
          };
          requestAnimationFrame(tour);
        });
        return { readyState: document.readyState, scene: w.__scene, src: w.__src, imagesIncompletes: images, rafParSeconde: images_par_s, decor: document.documentElement.dataset.periode ?? "-" };
      })
      .catch((e) => ({ erreur: String(e) }));
    const attente = [...enCours.entries()].map(([u, t]) => `${u.replace("http://localhost:3000", "")} (${Date.now() - t} ms)`);
    console.log(`DIAG ${etiquette} ${chemin} load=${charge} ${JSON.stringify(etat)} enCours=${JSON.stringify(attente)}`);
  }
}

test("diagnostic : avec le décor de Noël", async ({ page }) => {
  await page.goto("/?periode=noel");
  await mesurer(page, "noel");
});

test("diagnostic : sans décor", async ({ page }) => {
  await page.goto("/?periode=aucune");
  await mesurer(page, "aucune");
});
