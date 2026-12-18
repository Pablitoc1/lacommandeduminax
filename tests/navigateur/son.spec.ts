import { expect, test } from "@playwright/test";
import { adresseAuHasard } from "./aide";

/**
 * Le son (18/12) : musique d'ambiance et effets fabriqués dans le navigateur, un réglage toujours à portée.
 * Le navigateur des tests compte les notes jouées (oscillateurs) : c'est ainsi qu'on sait si la musique tourne.
 */

test.use({ extraHTTPHeaders: { "x-forwarded-for": adresseAuHasard() } });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { notes: number };
    w.notes = 0;
    const creer = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      w.notes++;
      return creer.call(this);
    };
  });
});

const notes = (page: import("@playwright/test").Page) => page.evaluate(() => (window as unknown as { notes: number }).notes);

test("rien ne sonne avant un geste ; ensuite la musique tourne, et le réglage la coupe pour de bon", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(800);
  expect(await notes(page), "aucun son avant un geste").toBe(0);

  // Un toucher n'importe où ouvre le son : la musique démarre.
  await page.locator("main").click({ position: { x: 5, y: 5 } });
  await expect.poll(() => notes(page), { timeout: 5000 }).toBeGreaterThan(0);

  // Les réglages : en haut, toujours là, le son avec l'apparence.
  await page.getByRole("banner").getByRole("button", { name: "Réglages" }).click();
  const feuille = page.getByRole("dialog", { name: "Réglages" });
  await expect(feuille).toBeVisible();
  const musique = feuille.getByRole("switch", { name: "Musique" });
  const effets = feuille.getByRole("switch", { name: "Effets" });
  await expect(musique).toHaveAttribute("aria-checked", "true");
  await musique.click();
  await effets.click();
  await expect(musique).toHaveAttribute("aria-checked", "false");
  await expect(feuille.getByRole("slider", { name: "Volume : musique" })).toHaveValue("0");

  // Tout coupé : le bouton le montre, et plus aucune note, même en touchant des boutons.
  await expect(page.getByRole("banner").getByRole("button", { name: "Réglages" }).locator(".signe-muet")).toBeAttached();
  await page.waitForTimeout(1500);
  const avant = await notes(page);
  await feuille.getByRole("button", { name: "Fermer" }).click();
  await page.waitForTimeout(2500);
  expect(await notes(page), "la musique s'est arrêtée").toBe(avant);

  // Le choix est gardé sur l'appareil.
  await page.reload();
  await page.getByRole("banner").getByRole("button", { name: "Réglages" }).click();
  await expect(page.getByRole("dialog", { name: "Réglages" }).getByRole("switch", { name: "Musique" })).toHaveAttribute("aria-checked", "false");
  await expect(page.getByRole("dialog", { name: "Réglages" }).getByRole("switch", { name: "Effets" })).toHaveAttribute("aria-checked", "false");

  // Remonter le volume rallume la musique.
  await page.getByRole("dialog", { name: "Réglages" }).getByRole("slider", { name: "Volume : musique" }).fill("40");
  await expect(page.getByRole("dialog", { name: "Réglages" }).getByRole("switch", { name: "Musique" })).toHaveAttribute("aria-checked", "true");
  const relance = await notes(page);
  await expect.poll(() => notes(page), { timeout: 5000 }).toBeGreaterThan(relance);
});

test("dans un jeu en plein écran, les réglages restent à portée", async ({ page }) => {
  await page.goto("/jouer");
  await page.getByRole("button", { name: "Créer un salon" }).click();
  await expect(page).toHaveURL(/\/jouer\/[A-HJ-NP-Z]{4}$/);
  await expect(page.getByPlaceholder("Ton pseudo")).toBeVisible();
  const jeu = page.locator(".bl-plein");
  await jeu.getByRole("button", { name: "Réglages" }).click({ timeout: 8000 });
  await expect(page.getByRole("dialog", { name: "Réglages" }).getByRole("switch", { name: "Effets" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Réglages" }).getByRole("radiogroup", { name: "Apparence" })).toBeVisible();
});

test("la course du rat se met en pause quand on ouvre les réglages", async ({ page }) => {
  await page.goto("/jeux/course-du-rat");
  await page.getByRole("button", { name: "Courir" }).click({ timeout: 15000 });
  const scene = page.locator(".cr-scene");
  await expect(scene).toHaveAttribute("data-ecran", "jeu");
  await scene.locator(".cr-hud").getByRole("button", { name: "Réglages" }).click();
  await expect(scene).toHaveAttribute("data-ecran", "pause");
  const feuille = page.getByRole("dialog", { name: "Réglages" });
  await expect(feuille).toBeVisible();
  // Échap ferme les réglages sans relancer la course.
  await page.keyboard.press("Escape");
  await expect(feuille).toBeHidden();
  await expect(scene).toHaveAttribute("data-ecran", "pause");
});
