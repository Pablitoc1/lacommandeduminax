import { expect, test, type Page } from "@playwright/test";
import { nouvelAppareil } from "./aide";

/**
 * Dernier étage (docs/design/quiz-paliers/README.md) : un quiz à paliers joué ensemble, en direct, sur deux appareils.
 * Sans compte, par le lien. On vote, la majorité répond, un joker, puis on descend ou on tombe. Jamais de défilement.
 */

async function sansDefiler(page: Page, etape: string) {
  const debord = await page.locator(".bl-plein").filter({ visible: true }).evaluate((e) => e.scrollHeight - e.clientHeight);
  expect(debord, `${etape} : l'écran de jeu défile`).toBeLessThanOrEqual(0);
}

async function monter(page: Page, pseudo: string) {
  await page.getByPlaceholder("Ton pseudo").fill(pseudo);
  await page.getByRole("button", { name: "Monter" }).click();
}

const reponses = (p: Page) => p.getByRole("group", { name: "Réponses" }).getByRole("button");

test("une montée à deux, sans compte, par le lien", async ({ browser, page }) => {
  test.setTimeout(120_000);
  const hote = (await nouvelAppareil(browser)).page;
  await hote.setViewportSize(page.viewportSize()!);
  await hote.goto("/jeux");
  await hote.locator(".carte-jeu[data-jeu=etage]").click();
  await expect(hote).toHaveURL(/\/jouer\/etage$/);
  await expect(hote.getByRole("heading", { name: "Dernier étage" })).toBeVisible();
  await sansDefiler(hote, "accueil");
  await hote.getByRole("button", { name: "Ouvrir une cabine" }).click();
  await expect(hote).toHaveURL(/\/jouer\/[A-HJ-NP-Z]{4}$/);
  const lien = new URL(hote.url()).pathname;
  await monter(hote, "Hôte du test");
  await expect(hote.getByRole("button", { name: "Monter" })).toBeEnabled();
  await sansDefiler(hote, "salon");

  const invite = (await nouvelAppareil(browser)).page;
  await invite.setViewportSize(page.viewportSize()!);
  await invite.goto(lien);
  await monter(invite, "Invité");
  await expect(invite.getByText("Hôte du test lance la cabine")).toBeVisible();
  await expect(hote.getByRole("list", { name: "Dans la cabine" }).getByRole("listitem")).toHaveCount(2);

  // Les réglages de l'hôte arrivent chez l'invité, qui ne peut pas les changer.
  await hote.getByRole("radiogroup", { name: "Temps" }).getByRole("radio", { name: "Long" }).click();
  await expect(invite.getByRole("radiogroup", { name: "Temps" }).getByRole("radio", { name: "Long" })).toHaveAttribute("aria-checked", "true");
  await expect(invite.getByRole("radiogroup", { name: "Temps" }).getByRole("radio", { name: "Court" })).toBeDisabled();
  await hote.getByRole("button", { name: "Monter" }).click();

  // Premier étage : les portes s'ouvrent ; l'hôte est capitaine et joue Confiance sur l'invité.
  for (const p of [hote, invite]) {
    await expect(reponses(p).first()).toBeEnabled({ timeout: 6000 });
    await sansDefiler(p, "question");
  }
  await expect(hote.getByText("Tu es capitaine.", { exact: false })).toBeVisible();
  await invite.locator("[data-joker=confiance]").click();
  await expect(invite.getByText("Le capitaine décide : Hôte du test")).toBeVisible();
  await invite.getByRole("button", { name: "Fermer" }).click();
  await hote.locator("[data-joker=confiance]").click();
  await hote.getByRole("radiogroup", { name: "Le joueur de confiance" }).getByRole("radio", { name: "Invité" }).click();
  await hote.getByRole("button", { name: "Utiliser" }).click();
  await expect(invite.getByText("Confiance : ton vote compte double.")).toBeVisible();

  // Les votes restent cachés jusqu'au verrou ; chacun voit qui a voté.
  await reponses(hote).nth(0).click();
  await expect(invite.getByRole("listitem", { name: /Hôte du test.*a voté/ })).toBeVisible();
  await expect(invite.locator(".de-pions img")).toHaveCount(0);
  await reponses(invite).nth(1).click();
  // Le vote double de l'invité l'emporte : le groupe répond B, chacun voit les votes.
  for (const p of [hote, invite]) {
    await expect(p.locator(".de-choix button[data-groupe]")).toHaveText(/^B/);
    await expect(p.locator(".de-choix .de-pions img")).toHaveCount(2);
  }
  await expect(hote.locator(".de-choix button[data-juste]")).toHaveCount(1, { timeout: 5000 });
  await sansDefiler(hote, "révélation");

  // Ensuite : si la cabine est montée, on descend avec le gain ; sinon elle tombe. Dans les deux cas, la fin.
  const fin = hote.locator(".de-fin");
  const descendre = hote.locator(".de-descendre");
  await expect(fin.or(descendre)).toBeVisible({ timeout: 12_000 });
  if (await descendre.isVisible()) {
    await expect(descendre).toBeEnabled({ timeout: 6000 });
    await descendre.click();
    await invite.locator(".de-descendre").click();
    await expect(hote.getByText("Descendus", { exact: true })).toBeVisible({ timeout: 8000 });
  }
  for (const p of [hote, invite]) {
    await expect(p.getByRole("list", { name: "Bonnes réponses" })).toBeVisible({ timeout: 8000 });
    await sansDefiler(p, "fin");
  }
  await expect(invite.getByText("Hôte du test relance la cabine")).toBeVisible();
  await hote.getByRole("button", { name: "Remonter" }).click();
  await expect(reponses(invite).first()).toBeEnabled({ timeout: 6000 });
});
