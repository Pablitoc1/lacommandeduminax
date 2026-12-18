import { expect, test, type Page, type Request } from "@playwright/test";
import { adresseAuHasard, creerCompte } from "./aide";

/**
 * Temps passé sur le site (src/components/site/Presence.tsx) : rien au chargement, un petit envoi par minute
 * pour un compte, page visible seulement ; un visiteur sans compte n'envoie qu'une fois. L'horloge de la page est avancée à la main.
 */

test.use({ extraHTTPHeaders: { "x-forwarded-for": adresseAuHasard() } });

function envois(page: Page): Request[] {
  const liste: Request[] = [];
  page.on("request", (r) => {
    if (r.url().endsWith("/api/presence")) liste.push(r);
  });
  return liste;
}

test("un compte envoie son temps une fois par minute, rien au chargement", async ({ page }) => {
  await page.clock.install();
  const liste = envois(page);
  await creerCompte(page, "presence");
  await page.waitForLoadState("networkidle");
  expect(liste, "rien au chargement").toHaveLength(0);

  await page.mouse.wheel(0, 100);
  const reponse = page.waitForResponse((r) => r.url().endsWith("/api/presence"));
  await page.clock.fastForward(61_000);
  expect(await (await reponse).json()).toEqual({ suivre: true });
  const corps = liste[0].postDataJSON() as { zones: Record<string, number> };
  expect(Object.keys(corps.zones)).toContain("accueil");
  expect(Object.values(corps.zones).reduce((a, b) => a + b, 0)).toBeGreaterThanOrEqual(55);
});

test("un visiteur sans compte n'envoie qu'une fois, puis plus rien", async ({ page }) => {
  await page.clock.install();
  const liste = envois(page);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const reponse = page.waitForResponse((r) => r.url().endsWith("/api/presence"));
  await page.clock.fastForward(61_000);
  expect(await (await reponse).json()).toEqual({ suivre: false });
  await page.clock.fastForward(61_000);
  await page.clock.fastForward(61_000);
  await page.waitForTimeout(300);
  expect(liste).toHaveLength(1);
});
