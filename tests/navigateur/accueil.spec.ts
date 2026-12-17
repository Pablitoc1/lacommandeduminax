import { expect, test } from "@playwright/test";
import phrases from "../../src/components/accueil/phrases.json";
import { adresseAuHasard, creerCompte } from "./aide";

const EMOJI = /\p{Extended_Pictographic}/u;
/** Le rouge d'action du comptoir (`--action`). */
const ROUGE_ACTION = "rgb(198, 42, 27)";

test.use({ extraHTTPHeaders: { "x-forwarded-for": adresseAuHasard() } });

async function sansDefilementHorizontal(page: import("@playwright/test").Page) {
  const largeurs = await page.evaluate(() => ({ contenu: document.documentElement.scrollWidth, ecran: window.innerWidth }));
  expect(largeurs.contenu).toBeLessThanOrEqual(largeurs.ecran);
}

test("la page d'accueil affiche le nom du site et invite à créer un compte", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/La Commande du Minax/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("La Commande du Minax");
  await expect(page.getByRole("link", { name: "Créer mon compte" })).toBeVisible();
  await sansDefilementHorizontal(page);
});

test("le design system « Le comptoir » est chargé, police servie par notre serveur", async ({ page }) => {
  const externes: string[] = [];
  page.on("request", (r) => {
    if (!r.url().startsWith("http://localhost") && !r.url().startsWith("data:")) externes.push(r.url());
  });
  await page.goto("/");
  const fond = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  expect(fond).toBe("rgb(228, 232, 234)");
  // `document.fonts.ready` peut se résoudre avant que la police ait commencé à charger : on attend qu'elle soit prête.
  await expect.poll(() => page.evaluate(() => document.fonts.check("16px Geologica"))).toBe(true);
  expect(externes).toEqual([]);
});

test("les pages publiques n'ont ni emoji ni défilement horizontal", async ({ page }) => {
  for (const chemin of ["/", "/connexion", "/inscription", "/reinitialiser"]) {
    await page.goto(chemin);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.locator("body").innerText(), chemin).not.toMatch(EMOJI);
    await sansDefilementHorizontal(page);
  }
});

test("la connexion propose la passkey d'abord, le mot de passe en secours", async ({ page }) => {
  await page.goto("/connexion");
  await expect(page.getByRole("button", { name: "Entrer avec une passkey" })).toBeVisible();
  await page.getByRole("button", { name: "Avec un mot de passe" }).click();
  await expect(page.getByRole("textbox", { name: "Pseudo" })).toBeVisible();
});

test("une page réservée renvoie vers la connexion", async ({ page }) => {
  await page.goto("/jungles");
  await expect(page.getByRole("link", { name: "Se connecter" })).toBeVisible();
});

test("le logo fait tourner les têtes de la bande, et reste fixe si les mouvements sont réduits", async ({ page }) => {
  await page.goto("/");
  const toile = page.locator(".haut .logo-bande canvas");
  const dessin = () => toile.evaluate((c) => (c as HTMLCanvasElement).toDataURL());
  await expect(toile).toHaveAttribute("data-pret", "");
  const avant = await dessin();
  await expect.poll(dessin).not.toBe(avant);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(toile).toHaveAttribute("data-pret", "");
  const fixe = await dessin();
  await page.waitForTimeout(400);
  expect(await dessin()).toBe(fixe);
});

test("visiteur : une seule action rouge, créer son compte ; se connecter en second", async ({ page, isMobile }) => {
  await page.goto("/");
  const creer = page.getByRole("link", { name: "Créer mon compte" });
  const connecter = page.locator("main").getByRole("link", { name: "Se connecter" });
  await expect(creer).toBeVisible();
  await expect(connecter).toBeVisible();

  // Règle du comptoir : le rouge est réservé à l'action principale, une seule par écran.
  const rouges = await page.locator("main a, main button").evaluateAll(
    (els, rouge) => els.filter((e) => e.getBoundingClientRect().width > 0 && getComputedStyle(e).backgroundColor === rouge).map((e) => e.textContent?.trim()),
    ROUGE_ACTION,
  );
  expect(rouges).toEqual(["Créer mon compte"]);

  // Les trois temps des awards sont montrés avant même d'avoir un compte.
  await expect(page.getByRole("list", { name: "Les étapes" }).getByRole("listitem")).toHaveCount(3);

  // Au téléphone, le bouton rouge prend toute la largeur de l'affiche ; sur ordinateur, il reste à sa taille.
  const colonne = await page.locator(".affiche-actions").evaluate((m) => m.clientWidth);
  const largeur = (await creer.boundingBox())!.width;
  if (isMobile) expect(largeur).toBeGreaterThanOrEqual(colonne - 1);
  else expect(largeur).toBeLessThan(colonne);

  await creer.click();
  await expect(page).toHaveURL(/\/inscription$/);
  await page.goto("/");
  await connecter.click();
  await expect(page).toHaveURL(/\/connexion$/);
});

test("la figurine de la bande dit sa phrase, un toucher en fait parler une autre", async ({ page }) => {
  await page.goto("/");
  const perso = page.locator(".affiche .perso");
  const phrase = perso.locator(".phrase span");
  // Le modèle 3D (ou sa photo, sans 3D sur l'appareil) apparaît une fois chargé, avec une phrase de phrases.json.
  await expect(perso).toHaveClass(/prete/);
  const textes = phrases.map((p) => p.phrase);
  const avant = await phrase.innerText();
  expect(textes).toContain(avant);
  await page.getByRole("button", { name: "Une autre phrase de la bande" }).click();
  await expect(perso).toHaveClass(/prete/);
  await expect.poll(() => phrase.innerText()).not.toBe(avant);
  expect(textes).toContain(await phrase.innerText());
  await sansDefilementHorizontal(page);
});

test("membre : l'accueil salue, montre l'édition ou son absence, et mène aux éditions passées", async ({ page, isMobile }) => {
  const pseudo = await creerCompte(page, "accueil");
  await page.goto("/");
  // Pas de « Salut » : le pseudo est sur le rond du profil, l'affiche prend toute la place.
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("La Commande du Minax");
  await expect(page.getByRole("link", { name: `Mon profil (${pseudo})` })).toBeVisible();
  // L'affiche des awards est toujours là : édition en cours, ou annoncée quand la base des tests n'en a pas encore.
  await expect(page.getByRole("heading", { level: 2, name: /The Jungles/ })).toBeVisible();

  // Le menu : en icônes en bas au téléphone, en texte dans le haut sur ordinateur.
  const menu = page.getByRole("navigation", { name: "Navigation principale" }).filter({ visible: true });
  await expect(menu).toHaveCount(1);
  await expect(menu).toHaveClass(isMobile ? /barre/ : /menu/);
  await expect(menu.getByRole("link", { name: "Accueil" })).toHaveAttribute("aria-current", "page");

  await page.getByRole("link", { name: /Les éditions passées/ }).click();
  await expect(page).toHaveURL(/\/historique$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Les éditions");
  await sansDefilementHorizontal(page);
});
