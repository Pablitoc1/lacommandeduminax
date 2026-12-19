import { test, type Page } from "@playwright/test";
import { adresseAuHasard } from "./aide";

// DIAGNOSTIC TEMPORAIRE (ne pas fusionner) : quelle partie du décor de Noël ralentit Safari.

test.use({ extraHTTPHeaders: { "x-forwarded-for": adresseAuHasard() } });
test.setTimeout(300_000);
test.describe.configure({ mode: "serial" });

const PAGES = ["/tierlist/toutes", "/jouer/etage", "/historique", "/jeux", "/jungles", "/"];

const CSS_FIXE = "*,*::before,*::after{animation:none!important}";
const JS_CALME = `(() => { const m = window.matchMedia.bind(window); window.matchMedia = (q) => q.includes("reduced-motion") ? Object.assign(m("all"), { matches: q.includes("reduce") }) : m(q); })()`;
const SANS_3D = `(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return String(t).startsWith("webgl") ? null : g.call(this, t, ...a); }; window.WebGL2RenderingContext = undefined; })()`;
const SANS_LOGO = `(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return String(t).startsWith("webgl") && this.closest(".haut") ? null : g.call(this, t, ...a); }; })()`;

type Variante = { depart?: string; css?: string; js?: string[]; reduit?: boolean };
const VARIANTES: Record<string, Variante> = {
  aucune: { depart: "/?periode=aucune" },
  noel: {},
  reduit: { reduit: true },
  cssFixe: { css: CSS_FIXE },
  jsCalme: { js: [JS_CALME] },
  sans3D: { js: [SANS_3D] },
  sansLogo: { js: [SANS_LOGO] },
  sans3DcssFixe: { js: [SANS_3D], css: CSS_FIXE },
  sansNeigeNiGuirlande: { css: ".neige,.guirlande{display:none!important}" },
  aucuneSans3D: { depart: "/?periode=aucune", js: [SANS_3D] },
  noel2: {},
};

async function mesurer(page: Page, etiquette: string, v: Variante) {
  if (v.reduit) await page.emulateMedia({ reducedMotion: "reduce" });
  for (const js of v.js ?? []) await page.addInitScript(js);
  if (v.css)
    await page.addInitScript((c) => {
      const s = document.createElement("style");
      s.textContent = c;
      document.documentElement.appendChild(s);
    }, v.css);
  await page.goto(v.depart ?? "/?periode=noel");
  const lignes: string[] = [];
  let bloques = 0;
  let raf = 0;
  let retard = 0;
  for (const chemin of PAGES) {
    const t0 = Date.now();
    let charge = -1;
    try {
      await page.goto(chemin, { timeout: 8_000 });
      charge = Date.now() - t0;
    } catch {
      bloques++;
    }
    await page.waitForTimeout(1500);
    const m = await page
      .evaluate(
        () =>
          new Promise<{ raf: number; retard: number }>((fin) => {
            let n = 0;
            let pire = 0;
            const debut = performance.now();
            const tour = () => {
              n++;
              if (performance.now() - debut < 2000) requestAnimationFrame(tour);
            };
            requestAnimationFrame(tour);
            let avant = performance.now();
            const tic = () => {
              const t = performance.now();
              pire = Math.max(pire, t - avant);
              avant = t;
              if (t - debut < 2000) setTimeout(tic, 0);
              else fin({ raf: n / 2, retard: Math.round(pire) });
            };
            setTimeout(tic, 0);
          }),
      )
      .catch(() => ({ raf: -1, retard: -1 }));
    raf += m.raf;
    retard += m.retard;
    lignes.push(`${chemin}:${charge}/${m.raf}/${m.retard}`);
  }
  console.log(`DIAG3 ${etiquette.padEnd(22)} bloques=${bloques} raf=${Math.round(raf / PAGES.length)} retardMax=${Math.round(retard / PAGES.length)} ${lignes.join(" ")}`);
}

for (const [nom, v] of Object.entries(VARIANTES)) {
  test(`diagnostic : ${nom}`, async ({ page }) => {
    await mesurer(page, nom, v);
  });
}
