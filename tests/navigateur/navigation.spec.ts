import { expect, test, type Page } from "@playwright/test";
import { adresseAuHasard, creerCompte } from "./aide";

// Next garde les pages quittées dans le document, cachées (`display: none`). Une règle de style
// « s'il y a un questionnaire / un récap / les awards sur la page » restait donc vraie sur la page suivante :
// menu du bas disparu, en-tête resté compact, fond sombre ou jaune resté (PR 70 et 71).
// Chaque page doit avoir exactement le même aspect qu'on y arrive directement ou après les questions et le récap.

test.use({ extraHTTPHeaders: { "x-forwarded-for": adresseAuHasard() } });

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
    };
  });
}

const menu = (page: Page) => page.getByRole("navigation", { name: "Navigation principale" }).filter({ visible: true });

test("après les questions et le récap, chaque page retrouve son aspect (menu, en-tête, fond)", async ({ page, isMobile }) => {
  await creerCompte(page, "aspect");
  // Une réponse : le récap « Mon année » existe.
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
    expect(await aspect(page), `${chemin} après les questions`).toEqual(attendus[chemin]);
  }

  // Le récap plein écran, sombre, puis retour au profil.
  await page.goto("/profil");
  await page.getByRole("link", { name: /Mon année 2026/ }).click();
  await expect(page.getByRole("heading", { name: /Ton année,/ })).toBeVisible();
  // Fermé en plein milieu (pas seulement à la carte finale).
  await page.keyboard.press("ArrowRight");
  await page.getByRole("button", { name: "Fermer le récap" }).click();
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
