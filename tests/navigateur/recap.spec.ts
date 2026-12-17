import { expect, test } from "@playwright/test";
import { adresseAuHasard, creerCompte } from "./aide";

// « Mon année » : après avoir répondu, le récap est dans le profil, se lit chapitre par chapitre
// jusqu'à la carte de l'année, et son image se télécharge. Chacun ne voit que le sien.

test.use({ extraHTTPHeaders: { "x-forwarded-for": adresseAuHasard() } });
test.describe.configure({ mode: "serial" });


test("après une réponse, mon récap se lit jusqu'à la carte et l'image se télécharge", async ({ page, browser }) => {
  const pseudo = await creerCompte(page, "recap");
  await page.goto("/jungles?q=mot");
  const mot = page.locator("input[id^='mot-']");
  const envoi = page.waitForResponse((r) => r.request().method() === "POST");
  await mot.fill("Mémorable");
  await mot.blur();
  await envoi;

  // Passer par les awards avant le profil : leurs couleurs ne doivent pas déteindre.
  await page.getByRole("link", { name: "Profil" }).or(page.locator('a[href="/profil"]')).first().click();
  await expect(page).toHaveURL(/\/profil$/);
  const lien = page.getByRole("link", { name: /Mon année 2026/ });
  await expect(lien).toBeVisible();
  const href = (await lien.getAttribute("href"))!;
  await lien.click();
  await expect(page.getByRole("heading", { name: new RegExp(`Ton année,\\s*${pseudo}`) })).toBeVisible();

  // La story : l'entrée du chapitre, puis mon mot, puis (avant la cérémonie) la suite et la carte de l'année.
  await page.getByRole("button", { name: "Lancer mon année" }).click();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("Mémorable", { exact: true })).toBeVisible();
  const telecharger = page.getByRole("link", { name: "Télécharger" });
  for (let i = 0; i < 15 && !(await telecharger.isVisible()); i++) await page.keyboard.press("ArrowRight");
  await expect(telecharger).toBeVisible();
  await expect(page.getByText("Ta carte de l'année", { exact: true })).toBeVisible();
  const image = await page.request.get((await telecharger.getAttribute("href"))!);
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toBe("image/png");

  // Fermer la story ramène au sommaire, puis à la couverture, puis au profil.
  await page.getByRole("button", { name: "Fermer", exact: true }).click();
  await expect(page.getByRole("button", { name: "Tout voir" })).toBeVisible();
  await page.getByRole("button", { name: "Retour" }).click();
  // En fermant, le profil reprend ses couleurs (le récap et les awards quittés restent cachés dans la page).
  await page.getByRole("button", { name: "Fermer le récap" }).click();
  await expect(page).toHaveURL(/\/profil$/);
  await expect(page.getByRole("heading", { name: "Mon profil" })).toBeVisible();
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe("rgb(228, 232, 234)");

  // Un autre compte, sur la même adresse : son propre récap, sans ma réponse.
  const autre = await browser.newPage({ extraHTTPHeaders: { "x-forwarded-for": adresseAuHasard() } });
  await creerCompte(autre, "autre");
  await autre.goto(href);
  await expect(autre.getByRole("heading", { name: /Ton année,/ })).toBeVisible();
  await expect(autre.getByText("Mémorable")).toHaveCount(0);
  await autre.close();
});

test("le récap demande d'être connecté", async ({ browser }) => {
  const visiteur = await browser.newPage();
  const r = await visiteur.request.get("/api/editions/00000000-0000-0000-0000-000000000000/recap/image");
  expect(r.status()).toBe(401);
  await visiteur.close();
});
