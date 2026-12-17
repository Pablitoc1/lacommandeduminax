// Les portraits de la bande (Tierlist) : la tête seule, entière, avec ses accessoires, comme détachée de la figurine.
// node portraits.mjs [id…]  →  public/bande/portraits/<id>-<taille>.webp (sans id : toute la bande). Voir LISEZMOI.md.
// Session cloud : CHEMIN_CHROMIUM=/opt/pw-browsers/chromium (une à deux minutes par personnage sans carte graphique).
//
// Même règle pour tous, sans réglage à la main : on garde la tête du modèle 3D (entre //@tete et //@corps, comme
// le logo), on la dessine seule, de trois quarts comme les figurines, puis on la centre dans un carré, à la même
// échelle que dans le logo : la tête est agrandie ou réduite par le 3e nombre de `boule` (bande.json), si bien que
// toutes les têtes ont la même présence, quelle que soit la taille de la figurine. Un nouveau personnage
// a son portrait dès que ses repères //@tete et //@corps sont posés. Les rendus bruts sont gardés dans le dossier
// temporaire : relancer après un changement de cadrage ne redessine que les têtes dont le modèle a changé.
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ici = import.meta.dirname, racine = path.join(ici, "../../../.."), sortie = path.join(racine, "public/bande/portraits");
const bande = JSON.parse(fs.readFileSync(path.join(ici, "bande.json"), "utf8"));
const seuls = process.argv.slice(2);

// La tête seule : la fonction du logo (cuire.mjs), reprise telle quelle pour que les deux restent d'accord.
const source = fs.readFileSync(path.join(ici, "cuire.mjs"), "utf8");
const tete = new Function("fs", "path", "ici", source.slice(source.indexOf("function tete"), source.indexOf("/** Range le modèle")) + "; return tete;")(fs, path, ici);

const RENDU = 768; // dessinée plus grande, puis réduite : plus nette, moins de grain
const PASSES = 192;
const ZOOM = 4;
const COTE = 0.78; // côté du carré, en part du rendu, pour une tête d'échelle 1 dans `boule`
const MARGE = 0.03; // marge minimale de chaque côté, si une tête est plus grande que le carré
const TAILLES = [128, 256, 512];

const gpu = process.platform === "darwin" ? ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
const nav = await chromium.launch({ args: gpu, ...(process.env.CHEMIN_CHROMIUM ? { executablePath: process.env.CHEMIN_CHROMIUM } : {}) });
const page = await nav.newPage();
page.on("pageerror", (e) => console.error(e.message));
await page.goto("file://" + path.join(ici, "moteur.html"));
// Sans sol : une tête détachée ne porte pas d'ombre (le moteur l'ajoute pour les figurines debout).
await page.evaluate(() => {
  globalThis.rendreTete = (0, eval)("(" + globalThis.rendre.toString().replace("sh=b[s]>0?", "sh=false?") + ")");
});

/** Le cadre de ce qui est dessiné (pixels assez opaques). */
function cadre(data, l, h) {
  let x0 = l, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < l; x++)
      if (data[(y * l + x) * 4 + 3] > 24) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  return { x0, y0, x1, y1 };
}

const bruts = path.join(os.tmpdir(), "portraits-bruts");

/** La tête dessinée seule, depuis le dossier temporaire si son modèle n'a pas changé. */
async function dessiner(b, zoom) {
  const opts = { nom: b.id, src: tete(b.id), w: RENDU, h: RENDU, n: PASSES, angle: 0.28, zoom, vue: [0.55, 7.5, (b.boule ?? [1.42])[0]] };
  const f = path.join(bruts, `${b.id}-${createHash("sha256").update(JSON.stringify(opts)).digest("hex").slice(0, 12)}.png`);
  if (fs.existsSync(f)) return fs.readFileSync(f);
  const url = await page.evaluate((a) => globalThis.rendreTete(a), opts);
  const png = Buffer.from(url.split(",")[1], "base64");
  fs.mkdirSync(bruts, { recursive: true });
  fs.writeFileSync(f, png);
  return png;
}

async function portrait(b) {
  // Si la tête touche un bord, on recule et on recommence (l'échelle change alors pour cette tête).
  for (let zoom = ZOOM; zoom > 2; zoom -= 0.5) {
    const png = await dessiner(b, zoom);
    const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const c = cadre(data, info.width, info.height);
    if (c.x1 < 0) throw new Error(`${b.id} : rien n'est dessiné (repères //@tete et //@corps ?)`);
    if (c.x0 <= 1 || c.y0 <= 1 || c.x1 >= info.width - 2 || c.y1 >= info.height - 2) continue;
    const l = c.x1 - c.x0 + 1, h = c.y1 - c.y0 + 1;
    const echelle = (b.boule ?? [1.42, 0, 1])[2];
    const cote = Math.max(Math.round(COTE * RENDU * echelle * (zoom / ZOOM)), Math.round(Math.max(l, h) / (1 - 2 * MARGE)));
    console.log(`  ${b.id} : tête de ${l} × ${h} px, carré de ${cote}${zoom !== ZOOM ? `, zoom ${zoom}` : ""}`);
    const seule = await sharp(png).extract({ left: c.x0, top: c.y0, width: l, height: h }).toBuffer();
    const carre = await sharp({ create: { width: cote, height: cote, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: seule, left: Math.round((cote - l) / 2), top: Math.round((cote - h) / 2) }])
      .png()
      .toBuffer();
    for (const t of TAILLES) await sharp(carre).resize(t, t, { kernel: "lanczos3" }).webp({ quality: t > 200 ? 84 : 88, alphaQuality: 90, effort: 6 }).toFile(path.join(sortie, `${b.id}-${t}.webp`));
    return;
  }
  throw new Error(`${b.id} : la tête dépasse du cadre même de loin.`);
}

// Un id hors de la bande (une figurine de base, par exemple) : il suffit que son modèle <id>.glsl existe.
const hors = seuls.filter((id) => !bande.some((b) => b.id === id) && /^[a-z0-9-]+$/.test(id) && fs.existsSync(path.join(ici, id + ".glsl")));
fs.mkdirSync(sortie, { recursive: true });
for (const b of [...bande, ...hors.map((id) => ({ id }))]) {
  if (seuls.length && !seuls.includes(b.id)) continue;
  const t = Date.now();
  await portrait(b);
  console.log("Portrait :", b.id, Math.round((Date.now() - t) / 1000), "s");
}
await nav.close();
