import { expect, test, type Page } from "@playwright/test";
import { adresseAuHasard, connecteEnTantQue, creerCompte, MOT_DE_PASSE, nouvelAppareil, pageAdmin, pseudoAdmin, seConnecter } from "./aide";

// Le profil : l'avatar est une figurine (jamais une photo envoyée), nom affiché, mot de passe.
// Chaque changement reste après un rechargement.

test.use({ extraHTTPHeaders: { "x-forwarded-for": adresseAuHasard() } });

const avatarProfil = (page: Page) => page.locator("main .tete.avatar.xl img");

test("avatar : la figurine de base, rien à envoyer ; l'admin attribue une figurine de la bande", async ({ page, browser }) => {
  const pseudo = await creerCompte(page, "figurine");
  await page.goto("/profil");
  await expect(avatarProfil(page)).toHaveAttribute("src", "/bande/portraits/base-128.webp");
  await expect(page.locator("input[type=file]")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Changer la photo" })).toHaveCount(0);

  const { contexte, page: admin } = await pageAdmin(browser);
  await admin.goto("/admin");
  await admin.getByRole("region", { name: "Comptes" }).getByRole("button", { name: new RegExp(`^${pseudo} `) }).click();
  const feuille = admin.getByRole("dialog", { name: pseudo });
  await expect(feuille.getByRole("button", { name: "Base" })).toHaveAttribute("aria-pressed", "true");
  await feuille.getByRole("button", { name: "Chat" }).click();
  await expect(feuille.getByRole("button", { name: "Chat" })).toHaveAttribute("aria-pressed", "true");
  await contexte.close();

  await page.reload();
  await expect(avatarProfil(page)).toHaveAttribute("src", "/bande/portraits/chat-128.webp");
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
