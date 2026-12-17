import sharp from "sharp";
import { expect, test } from "@playwright/test";
import { adresseAuHasard, connecteEnTantQue, creerCompte, MOT_DE_PASSE, nouvelAppareil, pseudoAdmin, seConnecter } from "./aide";

// Le profil : photo (une vraie photo envoyée, réduite par notre serveur, ou une figurine de la bande),
// nom affiché, mot de passe. Chaque changement reste après un rechargement.

test.use({ extraHTTPHeaders: { "x-forwarded-for": adresseAuHasard() } });

const photoProfil = (page: import("@playwright/test").Page) => page.getByRole("button", { name: "Changer la photo" }).locator("img");

test("photo de profil : une figurine, puis une vraie photo, puis retirer", async ({ page }) => {
  await creerCompte(page, "photo");
  await page.goto("/profil");
  await expect(photoProfil(page)).toHaveCount(0);

  // Une figurine de la bande.
  await page.getByRole("button", { name: "Changer la photo" }).click();
  const feuille = page.getByRole("dialog", { name: "Ta photo" });
  await expect(feuille.getByRole("list", { name: "Les figurines de la bande" }).getByRole("button")).toHaveCount(9);
  await feuille.getByRole("button", { name: "Chat" }).click();
  await expect(feuille).toBeHidden();
  await expect(photoProfil(page)).toHaveAttribute("src", "/bande/figurines/chat.webp");
  await page.reload();
  await expect(photoProfil(page)).toHaveAttribute("src", "/bande/figurines/chat.webp");
  await page.getByRole("button", { name: "Changer la photo" }).click();
  await expect(feuille.getByRole("button", { name: "Chat" })).toHaveAttribute("aria-pressed", "true");

  // Une vraie photo, trop grande : elle est réduite par notre serveur, pas refusée.
  const grande = await sharp({ create: { width: 3000, height: 2000, channels: 3, background: { r: 200, g: 60, b: 40 } } }).jpeg().toBuffer();
  await feuille.locator("input[type=file]").setInputFiles({ name: "moi.jpg", mimeType: "image/jpeg", buffer: grande });
  await expect(photoProfil(page)).toHaveAttribute("src", /^\/api\/fichiers\//, { timeout: 20_000 });
  await expect(feuille).toBeHidden();
  const src = await photoProfil(page).getAttribute("src");
  const image = await page.request.get(src!);
  expect(image.status()).toBe(200);
  const { width } = await sharp(await image.body()).metadata();
  expect(width).toBeLessThan(3000);

  // Retirer : l'initiale revient.
  await page.getByRole("button", { name: "Changer la photo" }).click();
  await feuille.getByRole("button", { name: "Retirer" }).click();
  await expect(feuille).toBeHidden();
  await expect(photoProfil(page)).toHaveCount(0);
});

test("un fichier qui n'est pas une image est refusé avec un message", async ({ page }) => {
  await creerCompte(page, "pasimage");
  await page.goto("/profil");
  await page.getByRole("button", { name: "Changer la photo" }).click();
  const feuille = page.getByRole("dialog", { name: "Ta photo" });
  await feuille.locator("input[type=file]").setInputFiles({ name: "texte.png", mimeType: "image/png", buffer: Buffer.from("ce n'est pas une image") });
  await expect(feuille.getByText(/\S/).and(feuille.locator(".erreur, [role=alert]")).first()).toBeVisible({ timeout: 15_000 });
  await expect(photoProfil(page)).toHaveCount(0);
});

test("nom affiché et mot de passe se changent ; l'ancien mot de passe ne marche plus", async ({ page, browser }) => {
  const pseudo = await creerCompte(page, "nom");
  const nom = `Minax ${pseudo.slice(-6)}`;
  await page.goto("/profil");

  await page.getByRole("button", { name: /^Nom affiché/ }).click();
  const feuilleNom = page.getByRole("dialog", { name: "Nom affiché" });
  await feuilleNom.getByLabel("Le nom que voit la bande").fill(nom);
  await feuilleNom.getByRole("button", { name: "Enregistrer" }).click();
  await expect(feuilleNom).toBeHidden();
  await expect(page.getByRole("button", { name: /^Nom affiché/ })).toContainText(nom);
  await page.reload();
  await expect(page.getByRole("button", { name: /^Nom affiché/ })).toContainText(nom);
  await expect(page.getByText(`Pseudo de connexion : ${pseudo}`)).toBeVisible();
  // Deux membres ne peuvent pas avoir le même nom affiché.
  await page.getByRole("button", { name: /^Nom affiché/ }).click();
  await feuilleNom.getByLabel("Le nom que voit la bande").fill(pseudoAdmin());
  await feuilleNom.getByRole("button", { name: "Enregistrer" }).click();
  await expect(feuilleNom.getByText("Ce nom est déjà utilisé.")).toBeVisible();
  await feuilleNom.getByRole("button", { name: "Fermer" }).click();

  await page.getByRole("button", { name: /^Mot de passe/ }).click();
  const feuilleMdp = page.getByRole("dialog", { name: "Changer le mot de passe" });
  // Un mauvais mot de passe actuel est refusé.
  await feuilleMdp.getByLabel("Mot de passe actuel").fill("pas le bon du tout");
  await feuilleMdp.getByLabel("Nouveau mot de passe").fill("le nouveau mot de passe");
  await feuilleMdp.getByRole("button", { name: "Enregistrer" }).click();
  await expect(feuilleMdp.getByText("Mot de passe actuel incorrect.")).toBeVisible();
  // Après l'erreur, le formulaire est vidé : on retape les deux.
  await feuilleMdp.getByLabel("Mot de passe actuel").fill(MOT_DE_PASSE);
  await feuilleMdp.getByLabel("Nouveau mot de passe").fill("le nouveau mot de passe");
  await feuilleMdp.getByRole("button", { name: "Enregistrer" }).click();
  await expect(feuilleMdp).toBeHidden();
  await expect(page.getByText("Mot de passe enregistré.")).toBeVisible();

  const { contexte, page: autre } = await nouvelAppareil(browser);
  await seConnecter(autre, pseudo, MOT_DE_PASSE);
  await expect(autre.getByText("Pseudo ou mot de passe incorrect.")).toBeVisible();
  await seConnecter(autre, pseudo, "le nouveau mot de passe");
  await expect(connecteEnTantQue(autre, nom)).toBeVisible();
  await contexte.close();
});
