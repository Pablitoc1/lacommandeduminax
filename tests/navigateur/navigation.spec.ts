import { expect, test, type Page } from "@playwright/test";
import { adresseAuHasard, creerCompte } from "./aide";

// Next garde les pages quittées dans le document, cachées (`display: none`). Une règle de style
// « s'il y a un questionnaire / un récap / les awards sur la page » restait donc vraie sur la page suivante :
// menu du bas disparu, en-tête resté compact, fond sombre ou jaune resté (PR 70 et 71).
// Chaque page doit avoir exactement le même aspect qu'on y arrive directement ou après les questions et le récap.

test.use({ extraHTTPHeaders: { "x-forwarded-for": adresseAuHasard() } });
// DIAGNOSTIC TEMPORAIRE
test.afterEach(async ({ page, browser }, info) => {
  if (info.status === info.expectedStatus) return;
  for (const p of browser.contexts().flatMap((c) => c.pages())) {
    const r = await p
      .evaluate(async () => {
        const cibles = [...document.querySelectorAll<HTMLElement>('[data-ligne="4"], a[aria-label="La Commande du Minax"], .haut a[href="/"]')];
        const out: string[] = [location.pathname];
        for (const c of cibles) {
          const boites: string[] = [];
          for (let i = 0; i < 6; i++) {
            const b = c.getBoundingClientRect();
            boites.push(`${b.x.toFixed(2)},${b.y.toFixed(2)},${b.width.toFixed(2)}x${b.height.toFixed(2)}`);
            await new Promise((f) => requestAnimationFrame(() => f(null)));
          }
          const b = c.getBoundingClientRect();
          const dessus = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
          const anims: string[] = [];
          for (let e: Element | null = c; e; e = e.parentElement)
            for (const a of e.getAnimations()) anims.push(`${e.tagName}.${String(e.className).slice(0, 20)}:${(a as CSSAnimation).animationName ?? (a as CSSTransition).transitionProperty ?? "waapi"}:${a.playState}`);
          out.push(`${c.tagName}.${String(c.className).slice(0, 30)} boites=${[...new Set(boites)].join(" | ")} dessus=${dessus?.tagName}.${String(dessus?.className).slice(0, 30)} anims=${anims.join(",")} scrollY=${scrollY} vv=${visualViewport?.offsetTop},${visualViewport?.height},${visualViewport?.scale}`);
        }
        return out.join("\n   ");
      })
      .catch((e) => String(e));
    console.log("DIAGPAGE", r);
  }
  void page;
});

type Aspect = { fond: string; hautEnTete: number; menuDuBas: boolean; margeBas: string };

async function aspect(page: Page): Promise<Aspect> {
  await expect(page.locator("main").last()).toBeVisible();
  // Les transitions de couleur ont le temps de finir.
  await page.waitForTimeout(400);
  return page.evaluate(() => {
    const visibles = [...document.querySelectorAll<HTMLElement>("main")].filter((m) => m.getBoundingClientRect().height > 0);
    const main = visibles.at(-1)!;
    const haut = document.querySelector<HTMLElement>(".haut");
    const barre = document.querySelector<HTMLElement>("nav.barre.fixe");
    return {
      fond: getComputedStyle(document.body).backgroundColor,
      hautEnTete: Math.round(haut?.getBoundingClientRect().height ?? 0),
      menuDuBas: Boolean(barre && barre.getBoundingClientRect().height > 0 && getComputedStyle(barre).display !== "none"),
      margeBas: getComputedStyle(main).paddingBottom,
      // DIAGNOSTIC TEMPORAIRE
      diag: `${location.pathname} w=${innerWidth} barre=${barre ? `${getComputedStyle(barre).display} h=${barre.getBoundingClientRect().height}` : "absente"} q=${document.querySelectorAll(".questionnaire").length} qvis=${[...document.querySelectorAll(".questionnaire")].map((q) => (q as HTMLElement).offsetParent !== null).join("/")} mains=${document.querySelectorAll("main").length}`,
    } as Aspect & { diag?: string };
  });
}

const menu = (page: Page) => page.getByRole("navigation", { name: "Navigation principale" }).filter({ visible: true });

test("après les questions et le récap, chaque page retrouve son aspect (menu, en-tête, fond)", async ({ page, isMobile }) => {
  await creerCompte(page, "aspect");
  // Une réponse : mon récap existe.
  await page.goto("/jungles?q=mot");
  const envoi = page.waitForResponse((r) => r.request().method() === "POST");
  await page.locator("input[id^='mot-']").fill("Fidèle");
  await page.locator("input[id^='mot-']").blur();
  await envoi;

  const pages = { "/": "Accueil", "/jeux": "Jeux" } as const;
  const attendus: Record<string, Aspect> = {};
  for (const chemin of [...Object.keys(pages), "/profil"]) {
    await page.goto(chemin);
    attendus[chemin] = await aspect(page);
    console.log("ASPECT direct", JSON.stringify(attendus[chemin]));
    delete (attendus[chemin] as Aspect & { diag?: string }).diag;
  }

  for (const [chemin, lien] of Object.entries(pages)) {
    await page.goto("/");
    // L'onglet The Jungles montre les éditions ; l'action de l'affiche ouvre les questions.
    await menu(page).getByRole("link", { name: "The Jungles" }).click();
    await page.locator(".editions .affiche-actions a.bouton.large").click();
    await expect(page.locator(".questionnaire")).toBeVisible();
    if (isMobile) {
      // Au téléphone, le menu du bas est caché pendant les questions : l'en-tête ramène à l'accueil.
      await page.getByRole("link", { name: "La Commande du Minax" }).click();
      await expect(page).toHaveURL(/\/$/);
      if (chemin !== "/") await menu(page).getByRole("link", { name: lien }).click();
    } else await menu(page).getByRole("link", { name: lien }).click();
    await expect(page).toHaveURL(new RegExp(`${chemin === "/" ? "/$" : chemin}`));
    const apres = await aspect(page);
    console.log("ASPECT apres", JSON.stringify(apres));
    delete (apres as Aspect & { diag?: string }).diag;
    expect(apres, `${chemin} après les questions`).toEqual(attendus[chemin]);
  }

  // Le récap en cartes, sans le haut du site, puis retour au profil.
  await page.goto("/profil");
  await page.getByRole("link", { name: /Mon récap/ }).click();
  await expect(page.locator("[data-carte]").first()).toBeVisible();
  // Quitté après avoir changé de carte.
  await page.keyboard.press("ArrowRight");
  await page.getByRole("link", { name: "Retour", exact: true }).click();
  await expect(page).toHaveURL(/\/profil$/);
  expect(await aspect(page), "/profil après le récap").toEqual(attendus["/profil"]);
  // Puis l'accueil, par le menu.
  await page.getByRole("link", { name: "La Commande du Minax" }).click();
  await expect(page).toHaveURL(/\/$/);
  expect(await aspect(page), "/ après le récap").toEqual(attendus["/"]);
});

test("au téléphone, le menu du bas disparaît pendant les questions et revient après", async ({ page, isMobile }) => {
  test.skip(!isMobile, "menu du bas : téléphone seulement");
  await creerCompte(page, "menubas");
  const barre = page.locator("nav.barre.fixe");
  await expect(barre).toBeVisible();
  await barre.getByRole("link", { name: "The Jungles" }).click();
  await expect(page).toHaveURL(/\/jungles$/);
  await expect(barre).toBeVisible();
  await page.locator(".editions .affiche-actions a.bouton.large").click();
  await expect(page.locator(".questionnaire")).toBeVisible();
  await expect(barre).toBeHidden();
  await page.goBack();
  await expect(page).toHaveURL(/\/jungles$/);
  await expect(barre).toBeVisible();
});

/** Le site défile encore : rien ne bloque <html> ni <body>, et une page plus haute que l'écran descend (molette sur ordinateur). */
async function defileEncore(page: Page, etape: string, telephone: boolean) {
  const bloque = await page.evaluate(() =>
    [document.documentElement, document.body].some((e) => getComputedStyle(e).overflowY === "hidden"),
  );
  expect(bloque, `${etape} : le défilement est bloqué`).toBe(false);
  await page.evaluate(() => scrollTo(0, 0));
  const reste = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  if (reste > 40) {
    // Le Safari des tests, en téléphone, n'a ni molette ni glissé du doigt : la page défile par le code, le style ci-dessus fait foi.
    if (telephone) await page.evaluate(() => scrollBy(0, 400));
    else {
      await page.mouse.move(100, 200);
      await page.mouse.wheel(0, 400);
    }
    await expect.poll(() => page.evaluate(() => scrollY), { message: `${etape} : la page ne défile pas` }).toBeGreaterThan(0);
  }
}

// Les jeux en plein écran (course du rat, lucarne) bloquaient le défilement de <html> ; la règle restait vraie
// sur toutes les pages suivantes, jusqu'à ce qu'on recharge.
for (const [jeu, attente] of [
  ["course", "La course du rat"],
  ["lucarne", "La lucarne"],
] as const) {
  test(`après ${attente}, les autres pages défilent encore`, async ({ page, isMobile }) => {
    await page.goto("/jeux");
    await defileEncore(page, "/jeux avant le jeu", isMobile);
    await page.locator(`.carte-jeu[data-jeu=${jeu}]`).click();
    await expect(page.getByRole("heading", { name: attente })).toBeVisible({ timeout: 30_000 });
    await page.getByRole("link", { name: "Retour aux jeux" }).click();
    await expect(page).toHaveURL(/\/jeux$/);
    await defileEncore(page, `/jeux après ${attente}`, isMobile);
    await menu(page).getByRole("link", { name: "Accueil" }).click();
    await expect(page).toHaveURL(/\/$/);
    await defileEncore(page, `/ après ${attente}`, isMobile);
  });
}

test("une feuille restée ouverte sur la page quittée ne bloque pas la suivante", async ({ page }) => {
  await page.goto("/");
  await menu(page).getByRole("link", { name: "Jeux" }).click();
  await expect(page).toHaveURL(/\/jeux$/);
  // Une feuille ouverte (comme celles des jeux) sur la page Jeux, puis retour arrière du téléphone.
  // On attend la grille : l'accueil quitté reste dans le document (caché) avec ses propres affiches.
  await expect(page.locator(".grille-jeux .carte-jeu").first()).toBeVisible();
  await page.evaluate(() => {
    const d = document.createElement("dialog");
    d.textContent = "Feuille";
    document.querySelector(".grille-jeux")!.append(d);
    d.showModal();
  });
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await menu(page).getByRole("link", { name: "Jeux" }).click();
  await expect(page).toHaveURL(/\/jeux$/);
});
