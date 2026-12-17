import { expect, test, type Page } from "@playwright/test";
import { adresseAuHasard, creerCompte } from "./aide";

// Le questionnaire ouvert directement par son adresse, sur un téléphone lent : ce qui est tapé
// avant que le code de la page soit prêt doit rester affiché, puis être enregistré.
// L'édition est ouverte aux propositions avant les tests (preparation.setup.ts).

test.use({ extraHTTPHeaders: { "x-forwarded-for": adresseAuHasard() } });
test.describe.configure({ mode: "serial" });

/** Questions de 2026 (`db/editions/2026-the-jungles.json`) : un mot, un moment, une catégorie avec recherche. */
const QUESTIONS = [
  { code: "mot", champ: "input[id^='mot-']", enregistre: true },
  { code: "moment", champ: "textarea[id^='moment-']", enregistre: true },
  { code: "m-artiste", champ: "input[id^='texte-']", enregistre: false },
] as const;

/** La page arrive tout de suite, son code une seconde et demie plus tard. */
async function telephoneLent(page: Page) {
  await page.route(/_next\/static\/.*\.js/, async (route) => {
    await new Promise((suite) => setTimeout(suite, 1500));
    await route.continue();
  });
}


test("ce qui est tapé avant la fin du chargement reste affiché et s'enregistre", async ({ page, context }) => {
  await creerCompte(page, "lent");
  for (const q of QUESTIONS) {
    const lente = await context.newPage();
    await telephoneLent(lente);
    // L'enregistrement part tout seul un instant après la frappe, ou en quittant le champ.
    const envoi = lente.waitForResponse((r) => r.request().method() === "POST");
    await lente.goto(`/jungles?q=${q.code}`, { waitUntil: "commit" });
    const texte = `tapé tôt ${q.code}`;
    await lente.locator(q.champ).fill(texte);
    // Le code arrive : React prend la main sur la page.
    await lente.waitForLoadState("networkidle");
    await expect(lente.locator(q.champ), `${q.code} : texte gardé`).toHaveValue(texte);
    if (q.enregistre) {
      await lente.locator(q.champ).blur();
      await envoi;
      await lente.unrouteAll({ behavior: "ignoreErrors" });
      await lente.reload();
      await expect(lente.locator(q.champ), `${q.code} : texte enregistré`).toHaveValue(texte);
    }
    await lente.close();
  }
});
