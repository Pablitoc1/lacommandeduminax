// Les figurines, en une commande. Voir LISEZMOI.md.
import { chromium } from "@playwright/test";
import sharp from "sharp";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ici = import.meta.dirname;
const images = path.join(ici, "..", "images");
const liste = path.join(ici, "bande.json");
const bande = JSON.parse(fs.readFileSync(liste, "utf8"));
const [, , ordre, id, nom] = process.argv;
const TETE = [115, 130, 350];
// Sur un Mac, la carte graphique ; ailleurs (session cloud), le rendu logiciel, bien plus lent. CHEMIN_CHROMIUM=/chemin/vers/chromium au besoin.
const GPU = process.platform === "darwin" ? ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];

/** Calcule une figurine sous plusieurs angles et rend les images brutes. */
async function rendre(qui, { l, h, passes, angles }) {
  const nav = await chromium.launch({ args: GPU, ...(process.env.CHEMIN_CHROMIUM ? { executablePath: process.env.CHEMIN_CHROMIUM } : {}) });
  try {
    const page = await nav.newPage();
    await page.goto("file://" + path.join(ici, "moteur.html"));
    const src = fs.readFileSync(path.join(ici, qui + ".glsl"), "utf8");
    const vues = [];
    for (const angle of angles) {
      const url = await page.evaluate((a) => globalThis.rendre(a), { nom: qui, src, w: l, h, n: passes, angle, zoom: 2.9, vue: [0.55, 7.5, 1.13] });
      vues.push(Buffer.from(url.split(",")[1], "base64"));
      process.stdout.write(".");
    }
    process.stdout.write("\n");
    return vues;
  } finally {
    await nav.close();
  }
}

/** Adoucit l'ombre au bord de l'image, pour qu'elle ne soit jamais coupée net. */
async function fondu(png) {
  const { data, info } = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: l, height: h } = info;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < l; x++) {
      const i = (y * l + x) * 4;
      if (data[i + 3] >= 200 || Math.max(data[i], data[i + 1], data[i + 2]) >= 40) continue;
      const f = Math.min(1, (Math.min(x, l - 1 - x) / l) * 5) * Math.min(1, ((h - 1 - y) / h) * 9);
      data[i + 3] = Math.round(data[i + 3] * f);
    }
  return sharp(data, { raw: { width: l, height: h, channels: 4 } }).png().toBuffer();
}

const tour = (n) => Array.from({ length: n }, (_, i) => 0.28 + (i / n) * Math.PI * 2);
const assembler = (l, h, fond, pieces) => sharp({ create: { width: l, height: h, channels: 4, background: fond } }).composite(pieces);

async function apercu(qui) {
  const vues = await rendre(qui, { l: 450, h: 600, passes: 50, angles: tour(4) });
  const sortie = path.join(os.tmpdir(), `figurine-${qui}.png`);
  await assembler(1800, 600, "#e4e8ea", vues.map((input, i) => ({ input, left: i * 450, top: 0 }))).png().toFile(sortie);
  console.log("Aperçu :", sortie);
}

async function calculer(qui) {
  const [brute] = await rendre(qui, { l: 900, h: 1200, passes: 600, angles: [0.28] });
  const image = await fondu(brute);
  await sharp(image).resize(720).webp({ quality: 88, alphaQuality: 90 }).toFile(path.join(images, `${qui}.webp`));
  const [x, y, cote] = (bande.find((b) => b.id === qui)?.tete ?? TETE).map((v) => Math.round(v * 1.5));
  await sharp(image).extract({ left: x, top: y, width: cote, height: cote }).resize(176).webp({ quality: 86 }).toFile(path.join(images, `tete-${qui}.webp`));
  const vues = await rendre(qui, { l: 480, h: 640, passes: 200, angles: tour(24) });
  const cases = await Promise.all(vues.map(async (v) => sharp(await fondu(v)).resize(360, 480).png().toBuffer()));
  await assembler(2160, 1920, "#0000", cases.map((input, i) => ({ input, left: (i % 6) * 360, top: Math.floor(i / 6) * 480 }))).webp({ quality: 80, alphaQuality: 80 }).toFile(path.join(images, `tour-${qui}.webp`));
  console.log("Images écrites pour", qui);
}

/** La page qui montre toute la bande, faite à partir de la liste. */
function planche() {
  const li = bande.filter((b) => fs.existsSync(path.join(images, b.id + ".webp"))).map((b) => `<li><img src="images/${b.id}.webp" width="720" height="960" alt=""><b>${b.nom}${b.avec ? " et " + b.avec : ""}</b></li>`);
  fs.writeFileSync(path.join(ici, "..", "bande.html"), `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>La bande · La Commande du Minax</title><link rel="stylesheet" href="tokens.css"><link rel="stylesheet" href="composants.css"><style>.bande{max-width:var(--page);margin:auto;padding:var(--e6) var(--marge);display:grid;grid-template-columns:repeat(auto-fill,minmax(min(45%,15rem),1fr));gap:var(--e6) 0;text-align:center}.bande img{width:100%;height:auto}.bande b{font-size:var(--t-section);font-weight:var(--fort)}</style></head><body><h1 class="cache">La bande</h1><ul class="bande">${li.join("")}</ul></body></html>\n`);
}

const connu = (qui) => /^[a-z0-9-]+$/.test(qui ?? "") && fs.existsSync(path.join(ici, qui + ".glsl"));

if (ordre === "nouveau" && /^[a-z0-9-]+$/.test(id ?? "") && nom) {
  if (connu(id)) throw new Error(`${id} existe déjà.`);
  fs.writeFileSync(path.join(ici, id + ".glsl"), fs.readFileSync(path.join(ici, "modele.glsl"), "utf8").replace("NOM", nom));
  bande.push({ id, nom, tete: TETE });
  fs.writeFileSync(liste, "[\n" + bande.map((b) => "  " + JSON.stringify(b)).join(",\n") + "\n]\n");
  await apercu(id);
} else if (ordre === "apercu" && connu(id)) await apercu(id);
else if (ordre === "calculer" && connu(id)) {
  await calculer(id);
  planche();
} else if (ordre === "planche") planche();
else {
  console.error("node figurine.mjs nouveau <id> <Nom> | apercu <id> | calculer <id> | planche");
  process.exitCode = 1;
}
