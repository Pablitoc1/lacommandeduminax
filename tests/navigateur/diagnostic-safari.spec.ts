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
const NEIGE_FIXE = ".neige::before,.neige::after{animation:none!important}";
const GUIRLANDE_FIXE = ".guirlande *{animation:none!important}";
const VARIANTES: Record<string, Variante> = {
  aucune: { depart: "/?periode=aucune" },
  noel: {},
  sans3D: { js: [SANS_3D] },
  neigeFixe: { css: NEIGE_FIXE },
  sansNeige: { css: ".neige{display:none!important}" },
  guirlandeFixe: { css: GUIRLANDE_FIXE },
  sansGuirlande: { css: ".guirlande{display:none!important}" },
  neigeEtGuirlandeFixes: { css: NEIGE_FIXE + GUIRLANDE_FIXE },
  sans3DneigeEtGuirlandeFixes: { js: [SANS_3D], css: NEIGE_FIXE + GUIRLANDE_FIXE },
  sans3DsansNeigeNiGuirlande: { js: [SANS_3D], css: ".neige,.guirlande{display:none!important}" },
  aucuneSans3D: { depart: "/?periode=aucune", js: [SANS_3D] },
};

async function mesurer(page: Page, etiquette: string, v: Variante) {
  if (v.reduit) await page.emulateMedia({ reducedMotion: "reduce" });
  for (const js of v.js ?? []) await page.addInitScript(js);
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
    if (v.css) await page.addStyleTag({ content: v.css }).catch(() => {});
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
    if (etiquette === "neigeEtGuirlandeFixes" || etiquette === "sansGuirlande") {
      const anims = await page
        .evaluate(() =>
          document.getAnimations().map((a) => {
            const t = (a.effect as KeyframeEffect | null)?.target as Element | null;
            const nom = (a as CSSAnimation).animationName ?? (a as CSSTransition).transitionProperty ?? a.constructor.name;
            return `${t?.tagName ?? "?"}.${typeof t?.className === "string" ? t.className.slice(0, 30) : ""}${(a.effect as KeyframeEffect | null)?.pseudoElement ?? ""}:${nom}:${a.playState}`;
          }),
        )
        .catch((e) => [String(e)]);
      const compte = new Map<string, number>();
      for (const x of anims) compte.set(x, (compte.get(x) ?? 0) + 1);
      console.log(`ANIMS ${etiquette} ${chemin} ${anims.length} ${JSON.stringify([...compte.entries()])}`);
    }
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
