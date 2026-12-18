import { expect, test, type Page } from "@playwright/test";
import { creerCompte, nouvelAppareil, sansDefilementHorizontal } from "./aide";

/**
 * La course du rat (docs/design/course-du-rat/README.md) : un jeu solo en plein écran, sans compte ou avec.
 * On ne touche à rien pendant la course : le rat finit toujours par tomber sur un obstacle de son couloir.
 */

async function sansDefiler(page: Page, etape: string) {
  const l = await page.evaluate(() => ({ haut: document.documentElement.scrollHeight - innerHeight, large: document.documentElement.scrollWidth - innerWidth }));
  expect(l.haut, `${etape} : l'écran défile`).toBeLessThanOrEqual(0);
  expect(l.large, `${etape} : l'écran défile de côté`).toBeLessThanOrEqual(0);
}

/** Lance une course et attend qu'elle finisse ; rend le magot affiché. */
async function courirJusquALaFin(page: Page): Promise<string> {
  await page.getByRole("button", { name: "Courir" }).click();
  await expect(page.getByRole("status")).toContainText("€");
  const fin = page.getByRole("dialog", { name: /factures|péage|guichet|fourgon|contrôleur/ });
  await expect(fin).toBeVisible({ timeout: 60_000 });
  return (await fin.locator(".cr-score").innerText()).trim();
}

test("sans compte : la carte mène au jeu, pause, course, record gardé sur l'appareil", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/jeux");
  await page.locator(".carte-jeu[data-jeu=course]").click();
  await expect(page).toHaveURL(/\/jeux\/course-du-rat$/);
  await expect(page.getByRole("heading", { name: "La course du rat" })).toBeVisible();
  await expect(page.getByText("Ton record : aucun")).toBeVisible();
  await expect(page.getByText("Sans compte, ton score reste sur cet appareil")).toBeVisible();
  await sansDefiler(page, "accueil du jeu");
  await sansDefilementHorizontal(page, "/jeux/course-du-rat");

  // Pause pendant le décompte, puis on reprend.
  await page.getByRole("button", { name: "Courir" }).click();
  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByRole("dialog", { name: "Pause" })).toBeVisible();
  await sansDefiler(page, "pause");
  await page.getByRole("button", { name: "Reprendre" }).click();
  await expect(page.getByRole("dialog", { name: "Pause" })).toBeHidden();
  await page.getByRole("button", { name: "Pause" }).click();
  await page.getByRole("button", { name: "Quitter" }).click();

  const magot = await courirJusquALaFin(page);
  await sansDefiler(page, "fin de course");
  await expect(page.getByText("Record", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Connecte-toi" })).toBeVisible();
  await page.getByRole("button", { name: "Classement" }).click();
  await expect(page.getByText(`Ton record : ${magot}`)).toBeVisible();

  // Le record reste sur l'appareil.
  await page.reload();
  await expect(page.getByText(`Ton record : ${magot}`)).toBeVisible();
});

test("avec un compte : le magot entre au classement, que les autres voient", async ({ page, browser }) => {
  test.setTimeout(90_000);
  const pseudo = await creerCompte(page, "rat");
  await page.goto("/jeux/course-du-rat");
  await expect(page.getByText("Sans compte, ton score reste sur cet appareil")).toBeHidden();
  const magot = await courirJusquALaFin(page);
  const fin = page.getByRole("dialog");
  await expect(fin.locator(".cr-rangs li.toi")).toContainText(pseudo);
  await expect(fin.getByRole("link", { name: "Connecte-toi" })).toBeHidden();
  await page.getByRole("button", { name: "Classement" }).click();
  await expect(page.locator(".cr-menu .cr-rangs li.toi")).toContainText(magot);

  // Un autre appareil, sans compte, voit ce magot dans les meilleurs.
  const autre = (await nouvelAppareil(browser)).page;
  await autre.setViewportSize(page.viewportSize()!);
  await autre.goto("/jeux/course-du-rat");
  await expect(autre.locator(".cr-menu .cr-rangs").getByText(pseudo)).toBeVisible();
});
