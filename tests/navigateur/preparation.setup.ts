import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test as preparer } from "@playwright/test";
import { adresseAuHasard, creerCompte, DOSSIER_ETAT, ETAT_ADMIN, lancerEtape, nommerAdmin, npm, PSEUDO_ADMIN } from "./aide";

// Avant tous les tests de la suite principale : les éditions sont importées, un compte administrateur
// est créé (comme le PO), et l'édition 2026 est ouverte aux propositions. Tous les tests partent de là.
// Les étapes suivantes (nommés, vote, cérémonie, palmarès) se testent dans la suite « edition », sur sa propre base.

preparer.use({ extraHTTPHeaders: { "x-forwarded-for": adresseAuHasard() } });

preparer("préparer la base : éditions importées, administrateur, propositions ouvertes", async ({ page }) => {
  preparer.setTimeout(90_000);
  npm("db:importer");
  const pseudo = await creerCompte(page, "admin");
  nommerAdmin(pseudo);
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: "The Jungles 2026" })).toBeVisible();
  await page.waitForLoadState("networkidle");

  if (await page.getByRole("button", { name: "Ouvrir les propositions" }).isVisible()) {
    await lancerEtape(page, "Ouvrir les propositions", "Annoncer les nommés");
  }
  await expect(
    page.getByRole("button", { name: "Annoncer les nommés" }),
    "La base des tests a déjà dépassé les propositions : lancer la suite sur une base neuve (docs/qualite/tests-automatiques.md).",
  ).toBeVisible();

  mkdirSync(DOSSIER_ETAT, { recursive: true });
  writeFileSync(PSEUDO_ADMIN, pseudo);
  await page.context().storageState({ path: ETAT_ADMIN });
});
