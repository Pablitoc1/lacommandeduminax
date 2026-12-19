import { test, type Page } from "@playwright/test";
import { adresseAuHasard } from "./aide";

// DIAGNOSTIC TEMPORAIRE (ne pas fusionner) : quelle partie du décor de Noël ralentit Safari.

test.use({ extraHTTPHeaders: { "x-forwarded-for": adresseAuHasard() } });
test.setTimeout(300_000);
test.describe.configure({ mode: "serial" });

const PAGES = ["/", "/tierlist/toutes", "/jouer/etage", "/jouer/file", "/historique", "/jeux", "/connexion", "/jungles"];

const VARIANTES: Record<string, string> = {
  noel: "",
  sansNeige: ".neige{display:none!important}",
  neigeFixe: ".neige::before,.neige::after{animation:none!important}",
  sansGuirlande: ".guirlande{display:none!important}",
  guirlandeFixe: ".guirlande *{animation:none!important}",
  sansScene: ".scene-saison{display:none!important}",
  sansFondsDeNoel: ":root{--sapin:none!important;--cadeaux:none!important;--bonhomme:none!important;--pere-noel:none!important}",
  toutFixe: "*,*::before,*::after{animation:none!important}",
};

async function mesurer(page: Page, etiquette: string, css: string, depart = "/?periode=noel") {
  if (css) await page.addInitScript((c) => {
    const s = document.createElement("style");
    s.textContent = c;
    document.documentElement.appendChild(s);
  }, css);
  await page.goto(depart);
  const lignes: string[] = [];
  let bloques = 0;
  let totalRaf = 0;
  for (const chemin of PAGES) {
    const t0 = Date.now();
    let charge = -1;
    try {
      await page.goto(chemin, { timeout: 8_000 });
      charge = Date.now() - t0;
    } catch {
      bloques++;
    }
    const raf = await page
      .evaluate(
        () =>
          new Promise<number>((fin) => {
            let n = 0;
            const debut = performance.now();
            const tour = () => {
              n++;
              if (performance.now() - debut < 1000) requestAnimationFrame(tour);
              else fin(n);
            };
            requestAnimationFrame(tour);
          }),
      )
      .catch(() => -1);
    totalRaf += raf;
    lignes.push(`${chemin}:${charge}/${raf}`);
  }
  console.log(`DIAG2 ${etiquette} bloques=${bloques} rafMoyen=${Math.round(totalRaf / PAGES.length)} ${lignes.join(" ")}`);
}

for (const [nom, css] of Object.entries(VARIANTES)) {
  test(`diagnostic : ${nom}`, async ({ page }) => {
    await mesurer(page, nom, css);
  });
}

test("diagnostic : mouvements réduits", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mesurer(page, "mouvementsReduits", "");
});

test("diagnostic : sans décor", async ({ page }) => {
  await mesurer(page, "aucune", "", "/?periode=aucune");
});
