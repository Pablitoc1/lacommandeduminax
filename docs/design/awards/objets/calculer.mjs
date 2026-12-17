// Calcule les objets 3D des awards avec le moteur des figurines. node calculer.mjs <brouillon|final> [nom]
import { chromium } from "@playwright/test";
import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const ici = import.meta.dirname;
const lire = (n) => fs.readFileSync(path.join(ici, n), "utf8");
const passes = process.argv[2] === "final" ? 600 : 60;
const feuillage = lire("feuillage.txt");
const plante = (n) => ({ nom: `plante-${n}`, src: lire("plante.glsl").replace("ETAPE=4", `ETAPE=${n}`), l: 900, h: 1200, zoom: 3, y: 1.12 });
const objets = [
  { nom: "cloche", src: lire("cloche.glsl"), l: 1200, h: 900, zoom: 3.6, y: 0.75, nu: true },
  { nom: "assiette", src: lire("assiette.glsl"), l: 1200, h: 900, zoom: 3.6, y: 0.75 },
  ...[1, 2, 3, 4].map(plante),
  ...[0, 1].map((n) => ({ nom: `feuille-${n}`, src: lire(`feuille-${n}.glsl`), l: 900, h: 1200, zoom: 2.9, y: 1.15, nu: true })),
].filter((o) => !process.argv[3] || o.nom.startsWith(process.argv[3]));

const nav = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await nav.newPage();
await page.goto("file://" + path.join(ici, "../../comptoir/figurines/moteur.html"));
for (const o of objets) {
  const url = await page.evaluate((a) => globalThis.rendre(a), { nom: o.nom, src: o.src.replace("//FEUILLAGE", feuillage), w: o.l, h: o.h, n: passes, angle: 0.28, zoom: o.zoom, vue: [0.55, 7.5, o.y] });
  const { data, info } = await sharp(Buffer.from(url.split(",")[1], "base64")).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  // Sans ombre pour les objets qui bougent, ombre adoucie au bord pour les autres.
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * 4;
      if (data[i + 3] >= (o.nu ? 250 : 200) || Math.max(data[i], data[i + 1], data[i + 2]) >= (o.nu ? (o.nom === "cloche" ? 60 : 14) : 40)) continue;
      const f = o.nu ? 0 : Math.min(1, (Math.min(x, info.width - 1 - x) / info.width) * 5) * Math.min(1, ((info.height - 1 - y) / info.height) * 9);
      data[i + 3] = Math.round(data[i + 3] * f);
    }
  await sharp(data, { raw: info }).webp({ quality: 88, alphaQuality: 90 }).toFile(path.join(ici, "../images", o.nom + ".webp"));
  console.log(o.nom);
}
await nav.close();
