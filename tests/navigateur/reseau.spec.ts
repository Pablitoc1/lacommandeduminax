import { expect, test, type Page, type Route } from "@playwright/test";
import { adresseAuHasard, creerCompte, estActionServeur } from "./aide";

// Le réseau qui flanche : le site est mis à jour (le serveur redémarre quelques secondes) pendant
// qu'un ami répond, ou le téléphone perd la connexion. Un envoi raté est réessayé une fois ;
// s'il échoue encore, un message clair et un bouton « Recharger ». Rien de tapé n'est perdu en silence.

test.use({ extraHTTPHeaders: { "x-forwarded-for": adresseAuHasard() } });

/** Fait échouer les `n` prochaines actions du serveur (comme un serveur qui redémarre). */
async function couperActions(page: Page, n = Infinity) {
  let restants = n;
  await page.route(
    () => true,
    async (route: Route) => {
      if (restants > 0 && estActionServeur(route.request())) {
        restants--;
        return route.abort("connectionreset");
      }
      return route.fallback();
    },
  );
}

const mot = (page: Page) => page.locator("input[id^='mot-']");

test("un envoi raté pendant une mise à jour du site est réessayé une fois, sans rien dire", async ({ page }) => {
  await creerCompte(page, "reessai");
  await page.goto("/jungles?q=mot");
  await page.waitForLoadState("networkidle");
  await couperActions(page, 1);
  await mot(page).fill("Résistant");
  await mot(page).blur();
  await expect(page.getByRole("status").filter({ hasText: "Enregistré" })).toBeVisible({ timeout: 10_000 });
  await expect(page.getByRole("alert").filter({ hasText: /\S/ })).toHaveCount(0);
  await page.unrouteAll({ behavior: "ignoreErrors" });
  await page.reload();
  await expect(mot(page)).toHaveValue("Résistant");
});

test("deux envois ratés : « Le site vient d'être mis à jour » et Recharger, qui recharge la page", async ({ page }) => {
  await creerCompte(page, "recharger");
  await page.goto("/jungles?q=mot");
  await page.waitForLoadState("networkidle");
  await couperActions(page);
  await mot(page).fill("Perdu ?");
  await mot(page).blur();
  const alerte = page.getByRole("alert").filter({ hasText: "Le site vient d'être mis à jour." });
  await expect(alerte).toBeVisible({ timeout: 10_000 });
  await page.unrouteAll({ behavior: "ignoreErrors" });
  const rechargement = page.waitForEvent("load");
  await alerte.getByRole("button", { name: "Recharger" }).click();
  await rechargement;
  await expect(page.getByRole("heading", { level: 1, name: "Ton année en un mot" })).toBeVisible();
  await expect(alerte).toHaveCount(0);
});

test("sans connexion : « Pas de connexion. Réessaie. », sans bouton Recharger", async ({ page, context }) => {
  await creerCompte(page, "horsligne");
  await page.goto("/jungles?q=mot");
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  await mot(page).fill("Dans le métro");
  await mot(page).blur();
  const alerte = page.getByRole("alert").filter({ hasText: "Pas de connexion. Réessaie." });
  await expect(alerte).toBeVisible({ timeout: 10_000 });
  await expect(alerte.getByRole("button", { name: "Recharger" })).toHaveCount(0);
  await context.setOffline(false);
});

test("les idées qui ne chargent pas : un essai de plus, puis un message et Recharger", async ({ page }) => {
  await creerCompte(page, "idees");
  // Un seul échec : le second essai les affiche.
  await couperActions(page, 1);
  await page.goto("/jungles?q=m-artiste");
  await expect(page.getByRole("heading", { level: 2, name: "Idées" })).toBeVisible({ timeout: 10_000 });
  await page.unrouteAll({ behavior: "ignoreErrors" });

  // Toujours en échec : le message et le bouton.
  await couperActions(page);
  await page.goto("/jungles?q=m-son");
  const message = page.getByText("Les idées n'ont pas pu être chargées.");
  await expect(message).toBeVisible({ timeout: 10_000 });
  await page.unrouteAll({ behavior: "ignoreErrors" });
  await page.getByRole("button", { name: "Recharger" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "Idées" })).toBeVisible();
  await expect(message).toHaveCount(0);
});
